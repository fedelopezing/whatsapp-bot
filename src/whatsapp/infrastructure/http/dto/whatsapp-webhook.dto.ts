import { ApiProperty } from '@nestjs/swagger';

export class WhatsappWebhookAckDto {
  @ApiProperty({ example: true })
  received: boolean;
}

export const WHATSAPP_WEBHOOK_BODY_SCHEMA = {
  type: 'object',
  required: ['object', 'entry'],
  properties: {
    object: { type: 'string', example: 'whatsapp_business_account' },
    entry: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: '100000000000001' },
          changes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'messages' },
                value: {
                  type: 'object',
                  properties: {
                    messaging_product: { type: 'string', example: 'whatsapp' },
                    metadata: {
                      type: 'object',
                      properties: {
                        display_phone_number: {
                          type: 'string',
                          example: '595981000000',
                        },
                        phone_number_id: {
                          type: 'string',
                          example: '1059283749283',
                        },
                      },
                    },
                    contacts: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          wa_id: { type: 'string', example: '595981000001' },
                          profile: {
                            type: 'object',
                            properties: {
                              name: {
                                type: 'string',
                                example: 'Cliente Ejemplo',
                              },
                            },
                          },
                        },
                      },
                    },
                    messages: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          id: { type: 'string', example: 'wamid.HBgLNDU2' },
                          from: { type: 'string', example: '595981000001' },
                          timestamp: { type: 'string', example: '1763890000' },
                          type: { type: 'string', example: 'text' },
                          text: {
                            type: 'object',
                            properties: {
                              body: { type: 'string', example: 'Hola' },
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};
