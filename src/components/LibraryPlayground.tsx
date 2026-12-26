"use client";
import { goal } from "@/lib/analytics";
import { useState, useEffect, useRef } from "react";
import { libraryPreview } from "@/lib/libraryPreview";
import LibraryEditor from "@/components/LibraryEditor";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import HomeButton from "@/components/HomeButton";
import AuthButtons from "@/components/AuthButtons";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Link from "next/link";
import Image from "next/image";
import type { StaticImageData } from "next/image";

type Props = {
  library: "dayjs" | "lodash";
  name: string;
  logo: StaticImageData;
  example: string;
  docs: string;
  version: string;
};

export default function LibraryPlayground({ library, name, logo, example, docs, version }: Props) {
  const [content, setContent] = useState(example);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleConsoleMessage = (event: MessageEvent) => {
    if (
      event.source === iframeRef.current?.contentWindow &&
      event.data?.type === "console" &&
      typeof event.data.message === "string"
    ) {
      setConsoleOutput((prevOutput) => [...prevOutput.slice(-199), event.data.message]);
    }
  };
  const onChange = (value?: string) => {
    setConsoleOutput([]);
    setContent(value || "");
  };

  useEffect(() => {
    window.addEventListener("message", handleConsoleMessage);
    setReady(true);

    return () => {
      window.removeEventListener("message", handleConsoleMessage);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen">
      <Header
        left={
          <div className="flex items-center space-x-4">
            <HomeButton />

            <h1 className="text-sm font-medium">{name} Playground</h1>
          </div>
        }
        right={
          <div className="flex space-x-4">
            <AuthButtons />
          </div>
        }
      />
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel defaultSize={50}>
          <div className="flex justify-between items-center bg-gray-800 px-2 py-1">
            <div className="flex items-center gap-4">
              <Image unoptimized src={logo} alt="logo" className="max-w-6 h-auto ml-2" />
              <Button
                onClick={() => {
                  goal("tool_use", library);
                  setConsoleOutput([]);
                  setRun((n) => n + 1);
                }}
                variant="outline"
              >
                Run ▶
              </Button>
            </div>
            <Link href={docs} target="_blank">
              {name} documentation
            </Link>
          </div>
          <LibraryEditor library={library} value={content} onChange={onChange} />
          <iframe
            key={run}
            id="iframe"
            ref={iframeRef}
            sandbox="allow-scripts"
            srcDoc={ready ? libraryPreview(library, version, content) : undefined}
            title="Preview"
            className="w-0 h-0"
          />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={50}>
          <div className="w-full h-full overflow-y-auto">
            <h3 className="mx-2">Console Output</h3>
            <div className="mx-2 ">
              {consoleOutput.map((message, index) => (
                <div key={index} className="text-sm">
                  {message}
                </div>
              ))}
            </div>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
      <Footer />
    </div>
  );
}
