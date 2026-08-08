import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Globe2, Loader2, Search, Sparkles } from "lucide-react";

interface AddKeywordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
  url: string;
  onUrlChange: (value: string) => void;
  error: string;
  loading: boolean;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function AddKeywordDialog(props: AddKeywordDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={props.onSubmit}>
          <DialogHeader>
            <div className="mb-2 flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Sparkles className="size-4" /></div>
            <DialogTitle>Track a new keyword</DialogTitle>
            <DialogDescription>We’ll scan up to five pages of Google results and keep monitoring the position daily.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-6">
            {props.error && <Alert variant="destructive"><AlertCircle /><AlertDescription>{props.error}</AlertDescription></Alert>}
            <div className="grid gap-2">
              <Label htmlFor="tracked-keyword">Keyword</Label>
              <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="tracked-keyword" value={props.keyword} onChange={(e) => props.onKeywordChange(e.target.value)} placeholder="best seo tools" className="pl-9" required /></div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="tracked-url">Website URL</Label>
              <div className="relative"><Globe2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="tracked-url" value={props.url} onChange={(e) => props.onUrlChange(e.target.value)} placeholder="https://example.com" className="pl-9" required /></div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => props.onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={props.loading}>{props.loading && <Loader2 className="animate-spin" />} Start tracking</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
