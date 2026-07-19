import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabasePublisherService {
  constructor(
    @Inject('SUPABASE_CLIENT') private readonly supabase: SupabaseClient,
  ) {}

  async broadcast(roomName: string, eventName: string, data: Record<string, any>) {
    const channel = this.supabase.channel(`room:${roomName}`);

    const status = await channel.send({
        type: 'broadcast',
        event: eventName,
        payload: {
            ...data,
            timestamp: new Date().toISOString(),
        },
    });

    console.log(`Broadcast status for room [${roomName}]:`, status);

    if (status !== 'ok') {
        throw new Error(`Failed to publish message. Supabase returned status: ${status}`);
    }

    return status;
  }
}