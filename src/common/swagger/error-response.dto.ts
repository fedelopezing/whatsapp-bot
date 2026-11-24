import { ApiProperty } from '@nestjs/swagger';

/**
 * Standard HTTP error payload documented across Swagger/OpenAPI responses.
 */
export class ErrorResponseDto {
  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Validation failed' })
  message: string | string[];

  @ApiProperty({ example: 'Bad Request' })
  error: string;
}
