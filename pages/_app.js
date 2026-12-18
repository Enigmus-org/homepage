import config from "@config/config.json";
import { JsonContext } from "context/state";
import { ThemeProvider } from "next-themes";
import Head from "next/head";
import "styles/style.scss";

const App = ({ Component, pageProps }) => {
  // default theme setup
  const { default_theme } = config.settings;

  return (
    <JsonContext>
      <Head>
        {/* responsive meta */}
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />
      </Head>
      <ThemeProvider
        attribute="class"
        defaultTheme={default_theme}
        enableSystem
      >
        <Component {...pageProps} />
      </ThemeProvider>
    </JsonContext>
  );
};

export default App;
