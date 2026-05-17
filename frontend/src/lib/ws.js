import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { getSession } from './auth';
let connection = null;
export function getConnection() {
    if (connection && connection.state !== 'Disconnected')
        return connection;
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
export function onJobProgress(cb) {
    getConnection()?.on('job:progress', cb);
}
export function onServerLog(cb) {
    getConnection()?.on('server:log', cb);
}
export function onServerStatus(cb) {
    getConnection()?.on('server:status', cb);
}
export function offJobProgress(cb) {
    connection?.off('job:progress', cb);
}
export function offServerLog(cb) {
    connection?.off('server:log', cb);
}
export function offServerStatus(cb) {
    connection?.off('server:status', cb);
}
