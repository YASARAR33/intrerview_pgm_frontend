import logo from './logo.svg';
import './App.css';
import InvoiceForm from './InvoiceForm';
import InvoiceList from './InvoiceList';

function App() {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start' }}>
        <InvoiceForm />
        <InvoiceList />
      </div>
    </div>
  );
}

export default App;
