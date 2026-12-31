import type { OverlayPayload } from './overlayWindow';
import type { NotificationAction } from '../src/types/global';
import { contextBridge, ipcRenderer } from 'electron';

const overlayApi = {
  onUpdate: (callback: (payload: OverlayPayload) => void) => {
    const listener = (_: Electron.IpcRendererEvent, payload: OverlayPayload) => callback(payload);
    ipcRenderer.on('overlay:update', listener);
    return () => ipcRenderer.removeListener('overlay:update', listener);
  },
  sendAction: (action: NotificationAction) => {
    ipcRenderer.send('notification:overlayAction', action);
  },
  dismiss: (alertId: string) => {
    ipcRenderer.send('notification:overlayAction', { type: 'dismiss', alertId });
  },
  openExternal: (url: string) => {
    ipcRenderer.invoke('app:openExternal', url);
  },
  getCustomSoundDataUrl: (customSoundFile: string): Promise<string | null> => {
    return ipcRenderer.invoke('notification:getCustomSoundDataUrl', customSoundFile);
  },
  setMenuExpanded: (expanded: boolean) => {
    ipcRenderer.send('overlay:menuExpanded', expanded);
  },
};

contextBridge.exposeInMainWorld('overlayApi', overlayApi);
