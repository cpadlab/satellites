import { useRef, useState, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import { CloudIcon, FileJsonIcon, UploadIcon, XIcon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from "@/components/ui/attachment";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useSatellites, type SourceMode } from "@/contexts/satellites";
import { LAYER_COLORS } from "@/lib/satellites/colors";
import type { SatelliteLayer } from "@/contexts/layers";

type UploadState = "idle" | "processing" | "error" | "done";

function formatSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SourcePanel = ({ open: controlledOpen, onOpenChange, hideTrigger = false }: { open?: boolean; onOpenChange?: (open: boolean) => void; hideTrigger?: boolean } = {}) => {

    const { t: translation, i18n } = useTranslation();
    const { mode, setMode, uploadMeta, uploadFile, clearUpload } = useSatellites();
    const [internalOpen, setInternalOpen] = useState(false);
    const open = controlledOpen ?? internalOpen;
    const setOpen = (nextOpen: boolean) => { setInternalOpen(nextOpen); onOpenChange?.(nextOpen); };
    const [tab, setTab] = useState<SourceMode>(mode);
    const [uploadState, setUploadState] = useState<UploadState>(uploadMeta ? "done" : "idle");
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleOpenChange = (nextOpen: boolean) => {
        if (nextOpen) {
            setTab(mode);
            setUploadState(uploadMeta ? "done" : "idle");
            setUploadError(null);
        }
        setOpen(nextOpen);
    };

    const handleFile = async (file: File | undefined) => {
        if (!file) return;
        setUploadState("processing");
        setUploadError(null);
        try {
            await uploadFile(file);
            setUploadState("done");
            setOpen(false);
        } catch (error) {
            setUploadState("error");
            const message = error instanceof Error ? error.message : "invalid-format";
            setUploadError(translation(message === "invalid-json"? "map.source.invalidJson" : message === "no-layers"? "map.source.noLayers" : "map.source.invalidFormat",));
        }
    };

    const handleDrop = (event: DragEvent) => {
        event.preventDefault();
        setDragging(false);
        void handleFile(event.dataTransfer.files[0]);
    };

    const totalElements = uploadMeta ? Object.values(uploadMeta.layers).reduce((sum, count) => sum + (count ?? 0), 0) : 0;

    return (
        <div className={hideTrigger ? undefined : "fixed bottom-4 left-28 z-10"}>
            <Dialog open={open} onOpenChange={handleOpenChange}>
                
                {!hideTrigger && (
                    <DialogTrigger render={(<Button variant="secondary" size="icon" className="relative" aria-label={translation("map.source.aria")}/>)}>
                        {mode === "api" ? <CloudIcon className="h-4 w-4" aria-hidden="true" /> : <FileJsonIcon className="h-4 w-4" aria-hidden="true" />}
                        <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px] leading-none tabular-nums">{translation(mode === "api" ? "map.source.api" : "map.source.file")}</Badge>
                    </DialogTrigger>
                )}
                
                <DialogContent>

                    <DialogHeader>
                        <DialogTitle>{translation("map.source.title")}</DialogTitle>
                        <DialogDescription>{translation("map.source.description")}</DialogDescription>
                    </DialogHeader>

                    <Tabs value={tab} onValueChange={(value) => setTab(value as SourceMode)}>
                        
                        <TabsList className="w-full">
                            <TabsTrigger value="api" className="flex-1">
                                <CloudIcon aria-hidden="true" />
                                {translation("map.source.api")}
                            </TabsTrigger>
                            <TabsTrigger value="upload" className="flex-1">
                                <FileJsonIcon aria-hidden="true" />
                                {translation("map.source.file")}
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="api" className="flex flex-col gap-3 pt-2">
                            <p className="text-sm text-muted-foreground">{translation("map.source.apiDescription")}</p>
                            <Button onClick={() => { setMode("api"); setOpen(false); }} disabled={mode === "api"}>
                                {translation("map.source.useApi")}
                            </Button>
                        </TabsContent>

                        <TabsContent value="upload" className="flex flex-col gap-3 pt-2">
                            
                            <input ref={inputRef} type="file" accept="application/json,.json" className="hidden" onChange={(event) => void handleFile(event.target.files?.[0])} />

                            {uploadMeta && uploadState !== "processing" ? (
                                <Attachment state={uploadState === "error" ? "error" : "done"} className="w-full">
                                    
                                    <AttachmentMedia>
                                        <FileJsonIcon aria-hidden="true" />
                                    </AttachmentMedia>
                                    
                                    <AttachmentContent>
                                        <AttachmentTitle>{uploadMeta.fileName}</AttachmentTitle>
                                        <AttachmentDescription>
                                            {formatSize(uploadMeta.fileSize)} · {translation("map.source.summary", {
                                                layers: Object.keys(uploadMeta.layers).length,
                                                count: totalElements,
                                            })}
                                        </AttachmentDescription>
                                    </AttachmentContent>
                                    
                                    <AttachmentActions>
                                        <AttachmentAction aria-label={translation("map.source.remove")} onClick={() => {void clearUpload(); setUploadState("idle");}}>
                                            <XIcon aria-hidden="true" />
                                        </AttachmentAction>
                                    </AttachmentActions>

                                </Attachment>
                            ) : (
                                <button type="button" onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={handleDrop} className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-8 text-center transition-colors ${dragging ? "border-primary bg-accent" : "hover:bg-accent"}`}>
                                    <UploadIcon className="size-5 text-muted-foreground" aria-hidden="true" />
                                    <span className="text-sm font-medium">{uploadState === "processing" ? translation("map.source.processing"): translation("map.source.drop")}</span>
                                    <span className="text-xs text-muted-foreground">{translation("map.source.dropHint")}</span>
                                </button>
                            )}

                            {uploadState === "error" && uploadError && (
                                <Alert variant="destructive">
                                    <AlertDescription>{uploadError}</AlertDescription>
                                </Alert>
                            )}

                            {uploadMeta && (
                                <>
                                    <div className="flex flex-wrap gap-1.5">
                                        {(Object.entries(uploadMeta.layers) as Array<[SatelliteLayer, number]>).map(([layer, count]) => (
                                            <Badge key={layer} variant="secondary" className="gap-1.5">
                                                <span className="size-2 rounded-full" style={{ backgroundColor: LAYER_COLORS[layer] }} aria-hidden="true" />
                                                {translation(`layout.layers.options.${layer}`)} · {count}
                                            </Badge>
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{translation("map.source.uploaded", {date: new Intl.DateTimeFormat(i18n.language, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", }).format(new Date(uploadMeta.uploadedAt)),})}</p>
                                    <Alert>
                                        <AlertDescription>{translation("map.source.oldData")}</AlertDescription>
                                    </Alert>
                                    <Button onClick={() => { setMode("upload"); setOpen(false); }} disabled={mode === "upload"}>
                                        <span>{translation("map.source.useFile")}</span>
                                    </Button>
                                </>
                            )}

                        </TabsContent>
                        
                    </Tabs>
                    
                </DialogContent>

            </Dialog>
        </div>
    );
};
