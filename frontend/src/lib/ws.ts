import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { getSession } from './auth';

let connection: ReturnType<typeof HubConnectionBuilder.prototype.build> | null = null;

export function getConnection() {
  if (connection && connection.state !== 'Disconnected') return connection;

  const session = getSession();
  const token = session?.accessToken ?? '';

  connection = new HubConnectionBuilder()
    .withUrl(`/hubs/jobs?access_token=${token}`)
    .configureLogging(LogLevel.Warning)
    .withAutomaticReconnect()
    .build();

  connection.start().catch(() => setTimeout(() => connection?.start(), 3000));
  return connection;
}

export function onJobProgress(cb: (data: { progress: number; message: string }) => void) {
  getConnection()?.on('job:progress', cb as (...args: unknown[]) => void);
}

export function onServerLog(cb: (data: { line: string; timestamp: string }) => void) {
  getConnection()?.on('server:log', cb as (...args: unknown[]) => void);
}

export function onServerStatus(cb: (data: { status: string }) => void) {
  getConnection()?.on('server:status', cb as (...args: unknown[]) => void);
}

export function offJobProgress(cb: (...args: unknown[]) => void) {
  connection?.off('job:progress', cb);
}

export function offServerLog(cb: (...args: unknown[]) => void) {
  connection?.off('server:log', cb);
}

export function offServerStatus(cb: (...args: unknown[]) => void) {
  connection?.off('server:status', cb);
}
