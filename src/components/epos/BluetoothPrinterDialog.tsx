import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/sonner';
import { bluetoothPrinter, SavedPrinter } from '@/api/bluetoothPrinter';
import { Bluetooth, PlugZap, Trash2, Link2 } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConnected?: () => void;
}

const BluetoothPrinterDialog: React.FC<Props> = ({ open, onOpenChange, onConnected }) => {
  const [saved, setSaved] = useState<SavedPrinter[]>([]);
  const [busy, setBusy] = useState(false);

  const refresh = () => setSaved(bluetoothPrinter.getSavedPrinters());

  useEffect(() => {
    if (open) refresh();
  }, [open]);

  const handleScan = async () => {
    if (!bluetoothPrinter.supported) {
      toast.error('Web Bluetooth not supported in this browser. Try Chrome/Edge on desktop.');
      return;
    }
    setBusy(true);
    try {
      const sp = await bluetoothPrinter.requestAndRememberPrinter();
      if (sp) {
        toast.success(`Paired with ${sp.name || 'printer'}`);
        refresh();
        onConnected?.();
      }
    } catch (e: any) {
      toast.error(e?.message || 'Failed to pair with printer');
    } finally {
      setBusy(false);
    }
  };

  const handleConnect = async (id: string) => {
    setBusy(true);
    try {
      await bluetoothPrinter.connectSavedById(id);
      toast.success('Printer connected');
      onConnected?.();
    } catch (e: any) {
      toast.error(e?.message || 'Failed to connect');
    } finally {
      setBusy(false);
    }
  };

  const handleForget = (id: string) => {
    bluetoothPrinter.removePrinter(id);
    refresh();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Bluetooth className="h-4 w-4"/> Bluetooth Printers</DialogTitle>
        </DialogHeader>

        {!bluetoothPrinter.supported && (
          <div className="p-3 text-sm rounded border bg-muted">
            Your browser doesn't support Web Bluetooth. Use Chrome/Edge on desktop with a BLE printer.
          </div>
        )}

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">Saved printers</div>
            <Button size="sm" variant="outline" onClick={refresh}>Refresh</Button>
          </div>

          <div className="space-y-2">
            {saved.length === 0 && (
              <div className="text-sm text-muted-foreground">No saved printers yet.</div>
            )}
            {saved.map((p) => (
              <div key={p.id} className="border rounded p-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{p.profileKey.toUpperCase()}</Badge>
                  <div>
                    <div className="font-medium">{p.name || 'Printer'}</div>
                    <div className="text-xs text-muted-foreground">ID: {p.id.slice(0, 8)}…</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" onClick={() => handleConnect(p.id)} disabled={busy}>
                    <Link2 className="h-4 w-4 mr-1"/> Connect
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleForget(p.id)} disabled={busy}>
                    <Trash2 className="h-4 w-4 mr-1"/> Forget
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Separator className="my-2"/>

        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Pair a new printer</div>
          <Button onClick={handleScan} disabled={busy}><PlugZap className="h-4 w-4 mr-1"/> Scan & Pair</Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BluetoothPrinterDialog;
