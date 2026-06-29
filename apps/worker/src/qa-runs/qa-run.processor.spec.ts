import { QaRunProcessor } from './qa-run.processor';

const RUN_ID = 'run-1';

type MockPrisma = {
  qaRun: { findFirst: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
  qaRunResult: { update: ReturnType<typeof vi.fn>; findMany: ReturnType<typeof vi.fn> };
};

function makePrisma(): MockPrisma {
  return {
    qaRun: { findFirst: vi.fn(), update: vi.fn() },
    qaRunResult: { update: vi.fn(), findMany: vi.fn() },
  };
}

const baseProvider = {
  type: 'Webhook',
  webhookUrl: 'https://example.com/hook',
  apiConfiguration: null,
};

const baseRun = {
  id: RUN_ID,
  provider: baseProvider,
  results: [],
};

describe('QaRunProcessor', () => {
  let processor: QaRunProcessor;
  let prisma: MockPrisma;

  beforeEach(() => {
    prisma = makePrisma();
    processor = new QaRunProcessor(prisma as never);
  });

  describe('processRun', () => {
    it('skips when run not found', async () => {
      prisma.qaRun.findFirst.mockResolvedValue(null);

      await processor.processRun(RUN_ID);

      expect(prisma.qaRun.update).not.toHaveBeenCalled();
    });

    it('sets status to Running at start', async () => {
      prisma.qaRun.findFirst.mockResolvedValue({ ...baseRun, results: [] });
      prisma.qaRunResult.findMany.mockResolvedValue([]);
      prisma.qaRun.update.mockResolvedValue({});

      await processor.processRun(RUN_ID);

      expect(prisma.qaRun.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ status: expect.stringContaining('Running') }),
        }),
      );
    });

    it('sets final status to Passed when all API items pass', async () => {
      const run = {
        ...baseRun,
        results: [
          { id: 'res-1', item: { callAction: '/dial' } },
        ],
      };
      prisma.qaRun.findFirst.mockResolvedValue(run);
      prisma.qaRunResult.update.mockResolvedValue({});
      prisma.qaRunResult.findMany.mockResolvedValue([{ status: 'Passed' }]);
      prisma.qaRun.update.mockResolvedValue({});
      vi.spyOn(processor, 'callProvider').mockResolvedValue({ ok: true });

      await processor.processRun(RUN_ID);

      const lastCall = prisma.qaRun.update.mock.calls.at(-1);
      expect(lastCall?.[0]).toEqual(
        expect.objectContaining({ data: expect.objectContaining({ status: expect.stringContaining('Passed') }) }),
      );
    });

    it('sets final status to Failed when any API item fails', async () => {
      const run = {
        ...baseRun,
        results: [{ id: 'res-1', item: { callAction: '/dial' } }],
      };
      prisma.qaRun.findFirst.mockResolvedValue(run);
      prisma.qaRunResult.update.mockResolvedValue({});
      prisma.qaRunResult.findMany.mockResolvedValue([{ status: 'Failed' }]);
      prisma.qaRun.update.mockResolvedValue({});
      vi.spyOn(processor, 'callProvider').mockRejectedValue(new Error('timeout'));

      await processor.processRun(RUN_ID);

      const lastCall = prisma.qaRun.update.mock.calls.at(-1);
      expect(lastCall?.[0]).toEqual(
        expect.objectContaining({ data: expect.objectContaining({ status: expect.stringContaining('Failed') }) }),
      );
    });

    it('keeps status Running when manual items remain Pending', async () => {
      const run = {
        ...baseRun,
        results: [{ id: 'res-1', item: { callAction: null } }],
      };
      prisma.qaRun.findFirst.mockResolvedValue(run);
      prisma.qaRunResult.findMany.mockResolvedValue([{ status: 'Pending' }]);
      prisma.qaRun.update.mockResolvedValue({});

      await processor.processRun(RUN_ID);

      const lastCall = prisma.qaRun.update.mock.calls.at(-1);
      expect(lastCall?.[0]).toEqual(
        expect.objectContaining({ data: expect.objectContaining({ status: expect.stringContaining('Running') }) }),
      );
    });

    it('skips API call for Manual provider type', async () => {
      const run = {
        id: RUN_ID,
        provider: { type: 'Manual', webhookUrl: null, apiConfiguration: null },
        results: [{ id: 'res-1', item: { callAction: '/dial' } }],
      };
      prisma.qaRun.findFirst.mockResolvedValue(run);
      prisma.qaRunResult.findMany.mockResolvedValue([{ status: 'Pending' }]);
      prisma.qaRun.update.mockResolvedValue({});
      const spy = vi.spyOn(processor, 'callProvider');

      await processor.processRun(RUN_ID);

      expect(spy).not.toHaveBeenCalled();
    });

    it('does not set completedAt when manual items remain', async () => {
      const run = {
        ...baseRun,
        results: [{ id: 'res-1', item: { callAction: null } }],
      };
      prisma.qaRun.findFirst.mockResolvedValue(run);
      prisma.qaRunResult.findMany.mockResolvedValue([{ status: 'Pending' }]);
      prisma.qaRun.update.mockResolvedValue({});

      await processor.processRun(RUN_ID);

      const lastCall = prisma.qaRun.update.mock.calls.at(-1);
      expect(lastCall?.[0].data.completedAt).toBeUndefined();
    });
  });

  describe('callProvider', () => {
    it('POSTs to webhookUrl for Webhook type', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ result: 'ok' }),
      });
      vi.stubGlobal('fetch', mockFetch);

      const result = await processor.callProvider(
        { type: 'Webhook', webhookUrl: 'https://example.com/hook', apiConfiguration: null },
        '/action',
      );

      expect(mockFetch).toHaveBeenCalledWith(
        'https://example.com/hook',
        expect.objectContaining({ method: 'POST' }),
      );
      expect(result).toEqual({ result: 'ok' });
      vi.unstubAllGlobals();
    });

    it('POSTs to apiConfig baseUrl for VoipCall type', async () => {
      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue({ called: true }),
      });
      vi.stubGlobal('fetch', mockFetch);

      await processor.callProvider(
        {
          type: 'VoipCall',
          webhookUrl: null,
          apiConfiguration: { baseUrl: 'https://api.example.com', apiKey: 'secret' },
        },
        '/v1/call',
      );

      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/v1/call',
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer secret' }),
        }),
      );
      vi.unstubAllGlobals();
    });

    it('throws when Webhook has no webhookUrl', async () => {
      await expect(
        processor.callProvider({ type: 'Webhook', webhookUrl: null, apiConfiguration: null }, '/x'),
      ).rejects.toThrow('no webhookUrl');
    });
  });
});
