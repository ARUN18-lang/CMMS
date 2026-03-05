import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import ParameterSelector from './components/ParameterSelector';
import ChatInterface from './components/ChatInterface';
import ReportsSection from './components/ReportsSection';
import GraphPanel from './components/GraphPanel';
import AlertBox from './components/AlertBox';
import { ParameterSelection } from './types/cnc';
import { startDataSimulation } from './utils/dataSimulator';
import ReportsPage from './pages/ReportsPage';

function App() {
  const [selectedParameter, setSelectedParameter] = useState<ParameterSelection | null>(null);
  const [route, setRoute] = useState<string>(window.location.hash || '');

  useEffect(() => {
    startDataSimulation();
    const onHash = () => setRoute(window.location.hash || '');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const sidebar = (
    <div className="flex flex-col h-full">
      <ParameterSelector
        onSelectionChange={setSelectedParameter}
        currentSelection={selectedParameter}
      />
      <div className="border-t border-gray-700 mt-4">
        <ReportsSection />
      </div>

      <div className="border-t border-gray-700 mt-4 p-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-medium" style={{ fontSize: '12px' }}>Quick Chat</div>
          <button
            onClick={() => window.dispatchEvent(new Event('open-chat-drawer'))}
            className="text-xs px-2 py-1 bg-teal-600 rounded text-white"
            style={{ fontSize: '12px' }}
          >
            Open
          </button>
        </div>
        <p className="text-[11px] text-gray-400 mt-2">Open the full chat drawer to ask about selected parameters.</p>
      </div>
    </div>
  );

  const mainContent = (
    <div className="h-full">
      {selectedParameter ? (
        <>
          <GraphPanel selection={selectedParameter} />
          <AlertBox selection={selectedParameter} />
        </>
      ) : (
        <div className="flex items-center justify-center h-full text-gray-400">
          <div className="text-center">
            <p className="text-xl mb-2">Select a parameter from the sidebar</p>
            <p className="text-sm">Choose Load, Current, Speed, or Temperature to begin monitoring</p>
          </div>
        </div>
      )}
    </div>
  );

  // If route requests a report page, render it full-screen
  if (route.startsWith('#reports/')) {
    return <ReportsPage />;
  }

  return <Layout sidebar={sidebar} mainContent={mainContent} chat={<ChatInterface selection={selectedParameter} />} />;
}

export default App;
