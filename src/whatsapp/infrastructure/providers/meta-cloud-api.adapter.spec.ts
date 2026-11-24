import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { buildDefaultPuntocodeRandomTenantSeed } from '../../../tenants/domain/constants/default-puntocode-random.seed';
import { WhatsappTenantConfig } from '../../domain/models/whatsapp-tenant-config.model';
import { MetaCloudApiAdapter } from './meta-cloud-api.adapter';

describe('MetaCloudApiAdapter profile menu', () => {
  const tenant: WhatsappTenantConfig = {
    id: 'tenant-test',
    ...buildDefaultPuntocodeRandomTenantSeed({
      phoneNumberId: '123456',
      whatsappAccessToken: 'synthetic-token',
    }),
  };
  const options = [
    { id: 'profile:puntocode', title: 'Desarrollo & Web' },
    { id: 'profile:random', title: 'Impresión 3D' },
  ];
  let adapter: MetaCloudApiAdapter;
  let post: jest.SpiedFunction<typeof axios.post>;

  beforeEach(() => {
    adapter = new MetaCloudApiAdapter(new ConfigService());
    post = jest.spyOn(axios, 'post').mockResolvedValue({ status: 200 });
  });

  afterEach(() => jest.restoreAllMocks());

  it('uses the actual tenant credentials and sends buttons when Meta accepts them', async () => {
    await expect(
      adapter.sendInteractiveOptions(tenant, '595000001234', 'Hola', options),
    ).resolves.toBe('interactive');
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith(
      expect.stringMatching(/\/123456\/messages$/),
      expect.objectContaining({
        type: 'interactive',
        interactive: {
          type: 'button',
          body: { text: 'Hola' },
          action: {
            buttons: options.map((reply) => ({ type: 'reply', reply })),
          },
        },
      }),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer synthetic-token',
        }),
      }),
    );
  });

  it('uses the numbered alternative only when Meta rejects the interactive message', async () => {
    post.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 400 },
    });
    await expect(
      adapter.sendInteractiveOptions(tenant, '595000001234', 'Hola', options),
    ).resolves.toBe('numeric');
    expect(post).toHaveBeenCalledTimes(2);
    expect(post.mock.lastCall?.[1]).toMatchObject({
      type: 'text',
      text: { body: 'Hola\n\n1. Desarrollo & Web\n2. Impresión 3D' },
    });
  });

  it('does not duplicate an interactive menu when Meta times out with an unknown result', async () => {
    post.mockRejectedValueOnce({ isAxiosError: true, code: 'ECONNABORTED' });
    await expect(
      adapter.sendInteractiveOptions(tenant, '595000001234', 'Hola', options),
    ).rejects.toThrow('WhatsApp Cloud API request failed');
    expect(post).toHaveBeenCalledTimes(1);
  });
});
