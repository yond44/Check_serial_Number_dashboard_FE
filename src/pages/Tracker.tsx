import { useEffect, useState } from 'react';
import { fetchProgress, fetchLastTicket, Ticket } from '../api/tickets';
import ProgressBar from '../components/ProgressBar';
import SerialTable from '../components/SerialTable';
import React from 'react';

export default function Tracker() {
  const [progress, setProgress] = useState(0);
  const [meta, setMeta] = useState({ total: 0, done: 0 });
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch both progress and ticket data
        const [progressResponse, ticketResponse] = await Promise.all([
          fetchProgress(),
          fetchLastTicket()
        ]);

        const progressData = progressResponse.data;
        const currentTicket = ticketResponse.data;

        // If status is completed but not 100%, set progress to 100%
        let adjustedProgress = progressData.percent;
        if (currentTicket?.status === 'Completed') {
          adjustedProgress = 100;
        }

        setProgress(adjustedProgress);
        setMeta({ total: progressData.total, done: progressData.done });
        setTicket(currentTicket);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setLoading(false);
      }
    };

    load();
    const id = setInterval(load, 3000);
    return () => clearInterval(id);
  }, []);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'Completed': return 'text-green-600';
      case 'Processing': return 'text-purple-600';
      case 'Pending': return 'text-yellow-600';
      case 'Cancelled': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  // Calculate failed items if status is completed but not all items are done
  const calculateStats = () => {
    const isCompleted = ticket?.status === 'Completed';
    const failed = isCompleted && meta.done < meta.total ? meta.total - meta.done : 0;
    const remaining = !isCompleted ? meta.total - meta.done : 0;
    const actuallyCompleted = meta.done;

    return { failed, remaining, completed: actuallyCompleted };
  };

  const { failed, remaining, completed } = calculateStats();

  // Calculate actual completion percentage
  const getCompletionPercentage = () => {
    if (ticket?.status === 'Completed') return '100.0';
    if (ticket?.data_count && ticket.data_count > 0) {
      return ((meta.done / ticket.data_count) * 100).toFixed(1);
    }
    return '0.0';
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-l p-8 text-white mb-8">
        <h2 className="text-3xl font-bold mb-2">
          Progress Tracker
        </h2>
        <p className="text-lg opacity-90">
          Monitor real-time processing progress and serial data
        </p>
        {ticket && (
          <div className="mt-4 flex items-center gap-4 text-sm">
            <span className="bg-white/20 px-3 py-1 rounded-full">
              Ticket #{ticket.ticket_number}
            </span>
            <span className="bg-white/20 px-3 py-1 rounded-full">
              {ticket.company_code}
            </span>
          </div>
        )}
      </div>

      {/* Ticket Information Bar */}
      {ticket && (
        <div className="bg-white rounded-lg shadow-md p-4 mb-6 flex flex-wrap items-center justify-between text-sm">
          <div className="flex items-center">
            <span className="text-gray-600">Ticket Number:</span>
            <span className="ml-2 font-semibold text-gray-900">{ticket.ticket_number}</span>
          </div>
          <div className="flex items-center">
            <span className="text-gray-600">Date:</span>
            <span className="ml-2 font-semibold text-gray-900">
              {new Date(ticket.date).toLocaleDateString('en-GB')}
            </span>
          </div>
          <div className="flex items-center">
            <span className="text-gray-600">Expected Count:</span>
            <span className="ml-2 font-semibold text-gray-900">{ticket.data_count.toLocaleString()}</span>
          </div>
        </div>
      )}

      {/* Progress Section */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900">Processing Progress</h3>
            {ticket && (
              <span className={`font-semibold ${getStatusColor(ticket.status)}`}>
                Status: {ticket.status}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : (
            <>
              <ProgressBar
                percent={progress}
                status={ticket?.status}
                currentItem={meta.done}
                totalItems={meta.total}
              />

              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Completed</p>
                  <p className="text-2xl font-bold text-green-600">{completed.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Total Rows</p>
                  <p className="text-2xl font-bold text-gray-900">{meta.total.toLocaleString()}</p>
                </div>
                {remaining > 0 ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Remaining</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {remaining.toLocaleString()}
                    </p>
                  </div>
                ) : failed > 0 ? (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600 mb-1">Failed</p>
                    <p className="text-2xl font-bold text-red-600">{failed.toLocaleString()}</p>
                  </div>
                ) : null}
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Completion</p>
                  <p className="text-2xl font-bold text-cyan-600">{getCompletionPercentage()}%</p>
                </div>
              </div>

              {/* Show summary message for completed tickets with failures */}
              {ticket?.status === 'Completed' && failed > 0 && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">
                    <span className="font-semibold">Processing Complete:</span> Successfully processed {completed.toLocaleString()} items.
                    {' '}{failed.toLocaleString()} items failed and may need to be reprocessed.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Serial Table Section */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Serial Data</h3>
        <SerialTable />
      </div>
    </div>
  );
}