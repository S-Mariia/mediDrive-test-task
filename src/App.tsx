import { ServiceLogsPage } from '@/pages';
import { Provider } from 'react-redux';
import { store } from '@/app/store';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';

const theme = createTheme({
  palette: {
    mode: 'light',
  },
});

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ServiceLogsPage />
      </ThemeProvider>
    </Provider>
  );
}

export default App;
