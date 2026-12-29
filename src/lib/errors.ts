export type FieldErrors = Partial<Record<'name' | 'price' | 'purchaseDate' | 'warrantyMonths', string>>;

export class ValidationError extends Error {
  constructor(readonly fields: FieldErrors) {
    super('Validation failed');
    this.name = 'ValidationError';
  }
}
