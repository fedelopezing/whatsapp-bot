import { InvalidWebhookEnvelopeError } from '../errors/whatsapp.errors';
import { extractInboundMessages } from './whatsapp-webhook-payload.domain';

const textMessage = {
  id: 'wamid.fixture',
  from: '59500000001',
  type: 'text',
  text: { body: 'Hola RANDOM' },
};

function notification(value: object) {
  return {
    object: 'whatsapp_business_account',
    entry: [{ changes: [{ field: 'messages', value }] }],
  };
}

describe('extractInboundMessages', () => {
  it('should retain supported messages and only attach the matching contact', () => {
    const payload = notification({
      metadata: { phone_number_id: '101' },
      contacts: [
        { wa_id: '59500000000', profile: { name: 'Otro' } },
        { wa_id: textMessage.from, profile: { name: ' Contacto de prueba ' } },
      ],
      messages: [
        { ...textMessage, ignored: 'provider metadata' },
        { ...textMessage, id: 'wamid.invalid', text: { body: 123 } },
      ],
    });

    expect(extractInboundMessages(payload)).toEqual([
      {
        phoneNumberId: '101',
        providerMessageId: 'wamid.fixture',
        phoneNumber: textMessage.from,
        payload: { message: textMessage, contactName: 'Contacto de prueba' },
      },
    ]);
  });

  it('should ignore status callbacks and messages without a registered-number identifier', () => {
    expect(
      extractInboundMessages(
        notification({
          metadata: { phone_number_id: '101' },
          statuses: [{ id: 'wamid.notification', status: 'delivered' }],
        }),
      ),
    ).toEqual([]);
    expect(
      extractInboundMessages(notification({ messages: [textMessage] })),
    ).toEqual([]);
  });

  it('should reject a malformed envelope or message list', () => {
    expect(() => extractInboundMessages({ object: 'other' })).toThrow(
      InvalidWebhookEnvelopeError,
    );
    expect(() =>
      extractInboundMessages(
        notification({
          metadata: { phone_number_id: '101' },
          messages: {},
        }),
      ),
    ).toThrow(InvalidWebhookEnvelopeError);
  });
});
