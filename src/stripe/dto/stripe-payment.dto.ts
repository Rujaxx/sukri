export class CreateStripePaymentDto {
    stripeToken : string
    amount : number
    currency:string
    description:string
}