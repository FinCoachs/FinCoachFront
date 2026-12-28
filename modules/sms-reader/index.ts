import { requireOptionalNativeModule } from 'expo';

export type SmsMessage = {
  address: string;
  body: string;
  /** Date de réception, en millisecondes. */
  date: number;
};

type SmsReaderModule = {
  listInboxAsync(senders: string[], since: number, limit: number): Promise<SmsMessage[]>;
};

/** Null hors Android, et dans Expo Go. */
export default requireOptionalNativeModule<SmsReaderModule>('SmsReader');
