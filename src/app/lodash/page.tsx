import library from "lodash/package.json";
import LibraryPlayground from "@/components/LibraryPlayground";
import logo from "@/../public/lodash.png";

const example =
  "// You can use lodash here!\n\nconst result = _.times(3, index => index); \n\nconsole.log(result);";

export default function Page() {
  return (
    <LibraryPlayground
      library="lodash"
      name="Lodash"
      logo={logo}
      example={example}
      docs="https://lodash.com/docs"
      version={library.version}
    />
  );
}
