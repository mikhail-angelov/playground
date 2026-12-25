"use client";
import { goal } from "@/lib/analytics";
import React, { useState, useEffect, useRef } from "react";
import LibraryEditor from "@/components/LibraryEditor";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import HomeButton from "@/components/HomeButton";
import AuthButtons from "@/components/AuthButtons";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Link from "next/link";
import Image from "next/image";
import logo from "@/../public/dayjs.png";

const example =
  "// You can use dayjs here!\n\nconst now = dayjs();\n\nconsole.log(now.format('YYYY-MM-DD HH:mm:ss'))";

export default function Page() {
  const [content, setContent] = useState(example);
  const [preview, setPreview] = useState<string>("");
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const setIframeContent = (value: string) => {
    setPreview(`    <html>
      <head>
        <script src="https://unpkg.com/dayjs@1.11.10/dayjs.min.js"></script>
      </head>
      <body><script>
       window.dayjs = dayjs;
      (function() {
        // Override console.log to post messages to the parent window
        const originalLog = console.log;
        console.log = function(...args) {
            window.parent.postMessage({ type: 'console', message: args.join(' ') }, '*');
            originalLog.apply(console, args);
        };
        //wrap mouse events and propagate to parent window
        document.addEventListener('mousemove', (event) => {
          window.parent.postMessage({ type: 'mousemove', event: { clientX: event.clientX, clientY: event.clientY } }, '*');
        });
        document.addEventListener('mouseup', (event) => {
          window.parent.postMessage({ type: 'mouseup', event: { clientX: event.clientX, clientY: event.clientY } }, '*');
        });
        ${value}
      })();
    </script>      </body>
  </html>`);
  };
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
    setIframeContent(value ?? "");
  };

  useEffect(() => {
    setIframeContent(example);
    window.addEventListener("message", handleConsoleMessage);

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

            <h1 className="text-sm font-medium">Day.js Playground</h1>
          </div>
        }
        right={
          <div className="flex space-x-4">
            <AuthButtons />
          </div>
        }
      />
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel>
          <div className="flex justify-between items-center bg-gray-800 px-2 py-1">
            <div className="flex items-center gap-4">
              <Image unoptimized src={logo} alt="logo" className="max-w-6 h-auto ml-2" />
              <Button onClick={() => { goal("tool_use", "dayjs"); setIframeContent(content); }} variant="outline">
                Run ▶
              </Button>
            </div>
            <Link href="https://day.js.org/docs/en/timezone/timezone" target="_blank">
              Day.js documentation
            </Link>
          </div>
          <LibraryEditor library="dayjs" value={content} onChange={onChange} />
          <iframe
            id="iframe"
            ref={iframeRef}
            sandbox="allow-scripts"
            srcDoc={preview}
            title="Preview"
            className="w-0 h-0"
          />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel>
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
