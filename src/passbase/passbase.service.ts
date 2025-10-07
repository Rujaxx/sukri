import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {PassbaseClient,
  PassbaseConfiguration,
  ResponseFormats} from '@passbase/node'
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PassbaseService {
  constructor(private readonly configService:ConfigService){}
  
  apikey = this.configService.get("PASSBASE_API_KEY")

  passbase:PassbaseConfiguration = new PassbaseConfiguration({
    apiKey:this.apikey,
    format: ResponseFormats.Json,
  });
  

// call the Passbase API getIdentity endpoint with Passbase Node.js server-side library


async callPassbaseAPI(identityAccessKey:string){
  const client = new PassbaseClient(this.passbase);
  const identity = await client.getIdentityById(identityAccessKey);
  console.log("IDENTITY INFO HERE: ", identity);
  console.log(identity.resources)
};


  async webhook(data:any) {
    try {
      const webhook = data
      switch (webhook.event) {
        case "VERIFICATION_REVIEWED":
          console.log("VERIFICATION_REVIEWED");
          this.callPassbaseAPI(webhook.key);
          break;
        case "IDENTITY_AUTHENTICATED":
          console.log("IDENTITY_AUTHENTICATED");
          this.callPassbaseAPI(webhook.key);
          break;
        case "VERIFICATION_COMPLETED":
          console.log("VERIFICATION_COMPLETED");
          this.callPassbaseAPI(webhook.key);
          break;
        default:
          console.log("Couldn't process webhook event");
      }
    } catch (error) {
      throw new HttpException(error?.message, HttpStatus.BAD_REQUEST);
    }
  }
 
}
