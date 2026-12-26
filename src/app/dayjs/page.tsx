import library from "dayjs/package.json";
import LibraryPlayground from "@/components/LibraryPlayground";
import logo from "@/../public/dayjs.png";

const example =
  "// You can use dayjs here!\n\nconst now = dayjs();\n\nconsole.log(now.format('YYYY-MM-DD HH:mm:ss'))";

export default function Page() {
  return (
    <LibraryPlayground
      library="dayjs"
      name="Day.js"
      logo={logo}
      example={example}
      docs="https://day.js.org/docs/en/timezone/timezone"
      version={library.version}
    />
  );
}
