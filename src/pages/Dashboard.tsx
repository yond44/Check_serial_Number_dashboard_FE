import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/authcontext';
import Sidebar from '../components/Sidebar';
import CreateTicketForm from '../components/CreateTicketForm';
import TicketCard from '../components/TicketCard';
import EditTicketModal from '../components/EditTicketModal';
import DeleteModal from '../components/DeleteModal';
import RegisterForm from '../components/RegisterForm';
import Clients from './Clients';
import SerialTable from '../components/SerialTable';
import ImeiTable from '../components/ImeiTable';
import UploadPage from './uploadPage';
import { deleteTicket, getTicketProgress, getTicketNumberList, Ticket, getCoverageTicket, TicketAllProgress, getTicketAllProgress } from '../api/tickets';
import Home from '../components/Home';
import ChangePasswordPage from '../pages/ChangePasswordPage';
import React from 'react';
import ProgressBar from '../components/ProgressBar';
import DropDown from '../components/DropDown';
import { getAllClients, Client } from '../api/clients';
import ProxiesPage from '../pages/ProxiesPage';
import UploadProxiesPage from '../pages/UploadProxiesPage';

interface ProgressData {
  total: number;
  done: number;
  percent: number;
  status: 'Pending' | 'Processing' | 'Completed' | 'Cancelled';
}

interface TicketOption {
  _id: string;
  ticket_number: string;
}

interface Option {
  label: string;
  value: string;
}

export default function Dashboard() {
  const [codeOptions, setCodeOptions] = useState<Option[]>([]);
  const [selectedCode, setSelectedCode] = useState<Option | null>();
  const [ticketOptions, setTicketOptions] = useState<Option[]>([]);
  const { user } = useAuth();
  const location = useLocation();
  const [ progressedTickets, setProgressedTickets ] = useState<TicketAllProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [filter, setFilter] = useState<'all' | 'Pending' | 'Processing' | 'Completed' | 'Cancelled'>('all');

  // Progress tracker state
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [ticketList, setTicketList] = useState<TicketOption[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Option | null>();
  const [progressLoading, setProgressLoading] = useState(false);
  const [ticketsLoading, setTicketsLoading] = useState(false);
  const [progressError, setProgressError] = useState<string | null>(null);
  const [serialTableRefreshKey, setSerialTableRefreshKey] = useState(0);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [serialRefreshToogle, setSerialRefreshToogle] = useState(true);

  // Add state for delete modal
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    ticketId: string | null;
    ticketNumber: string | null;
  }>({
    isOpen: false,
    ticketId: null,
    ticketNumber: null
  });

  // Check if user is super admin - using consistent check with Sidebar
  const isSuperAdmin = user?.superadmin === '1';

  // Load ticket list for progress tracker
  const loadTicketList = async () => {
    try {
      setTicketsLoading(true);
  
      const response = isSuperAdmin
        ? await getTicketNumberList(selectedCode?.value || "")
        : await getCoverageTicket(selectedCode?.value || "", "false");
  
      const tickets = response.data;
      setTicketList(tickets);
  
      const formattedOptions = tickets.map((ticket: TicketOption) => ({
        label: ticket.ticket_number,
        value: ticket.ticket_number,
      }));

      setTicketOptions(formattedOptions);
      
    } catch (error) {
      console.error('Failed to fetch ticket list:', error);
      setProgressError('Failed to load tickets');
    } finally {
      setTicketsLoading(false);
    }
  };

  const loadAllProgressTicket = async () => {
    if (!isSuperAdmin) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
  
      const response = await getTicketAllProgress(selectedCode?.value || "")
  
      const progressedTickets = response.data;
      setProgressedTickets(progressedTickets);
    } catch (error) {
      console.error('Failed to fetch all progressed ticket list:', error);
      setProgressError('Failed to load all progressed tickets list');
    } finally {
      setLoading(false);
    }
  };

  // Load progress data
  const loadProgress = async (ticketNumber?: string) => {
    const ticket = ticketNumber || selectedTicket?.value;
    if (!ticket) return;

    try {
      setProgressLoading(true);
      setProgressError(null);
      const response = await getTicketProgress(ticket);
      setProgress(response.data);

      // Trigger SerialTable refresh by updating the key
      setSerialTableRefreshKey(prev => prev + 1);
    } catch (error) {
      console.error('Failed to fetch progress:', error);
      setProgressError('Failed to load progress data');
    } finally {
      setProgressLoading(false);
    }
  };

  const fetchData = async () => {
    try {
      const response = await getAllClients("1");
      const firstOption = [{ label: "All Code", value: "" }]
      const formattedOptions = response.data.map((client: Client) => ({
        label: `${client.company_code} (${client.company_name})`,
        value: client.company_code,
      }));

      const newOption = firstOption.concat(formattedOptions);
      setCodeOptions(newOption);
      // Auto-select the first ticket if available
      if (response.data.length > 0 && !selectedCode) {
        setSelectedCode({ label: "All Code", value: "" });
      }
    } catch (error) {
      console.error('Error fetching clients:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [location.pathname]);

  useEffect(() => {
    // Only fetch tickets on the main dashboard page and if user is super admin
    if (location.pathname === '/dashboard/tickets' && isSuperAdmin) {
      loadAllProgressTicket();
    } else if (location.pathname === '/dashboard/tracker') {
      loadTicketList();
      setSelectedTicket(null);
    } else {
      setLoading(false);
    }
  }, [location.pathname, isSuperAdmin, selectedCode]);

  useEffect(() => {
    if (location.pathname === '/dashboard/tracker' && selectedTicket) {
      loadProgress();
    }
  }, [selectedTicket, location.pathname]);

  // Auto-refresh progress every 5 seconds when processing
  useEffect(() => {
    if (location.pathname !== '/dashboard/tracker' || !autoRefresh || !selectedTicket || progress?.status !== 'Processing') return;

    const interval = setInterval(() => {
      loadProgress();
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh, selectedTicket, progress?.status, location.pathname]);

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    loadAllProgressTicket();
  };

  // Updated handleDeleteTicket to show modal
  const handleDeleteTicket = async (id: string) => {
    const ticket = progressedTickets.find(t => t._id === id);
    if (ticket) {
      setDeleteModal({
        isOpen: true,
        ticketId: id,
        ticketNumber: ticket.ticket_number
      });
    }
  };

  // Handle delete confirmation
  const handleDeleteConfirm = async (id: string) => {
    try {
      await deleteTicket(id);
      loadAllProgressTicket();
      setDeleteModal({ isOpen: false, ticketId: null, ticketNumber: null });
    } catch (error) {
      console.error('Failed to delete ticket:', error);
    }
  };

  // Handle delete cancel
  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, ticketId: null, ticketNumber: null });
  };

  const handleEditTicket = (ticket: Ticket) => {
    setEditingTicket(ticket);
  };

  const handleEditSuccess = () => {
    setEditingTicket(null);
    loadAllProgressTicket();
  };

  const filteredTickets = progressedTickets.filter(ticket =>
    filter === 'all' ? true : ticket.status === filter
  );

  // Update the getStatusText function to handle both cases
  const getStatusText = (status: string): 'Pending' | 'Processing' | 'Completed' | 'Cancelled' => {
    // Convert to lowercase for comparison to handle both cases
    const lowerStatus = status.toLowerCase();
    switch (lowerStatus) {
      case 'pending': return 'Pending';
      case 'processing': return 'Processing';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return 'Pending'; // Default fallback
    }
  };


  // Render progress tracker and serial table combined
  const renderTrackerPage = () => {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">Progress Tracker</h1>
          <p className="text-lg opacity-90">Monitor real-time processing progress and serial data</p>
        </div>

        {/* Progress Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
            <h2 className="text-xl font-bold text-gray-900">Processing Progress</h2>

            {/* Controls */}
            <div className="flex items-center gap-4">
              {/* Only show Company Code dropdown for super admins */}
              {isSuperAdmin && (
                <div className="flex items-center gap-2 text-sm">
                  <label className="text-sm font-medium text-gray-700">Company Code:</label>
                  <DropDown
                    selectedValue={selectedCode}
                    options={codeOptions}
                    setValue={setSelectedCode}
                  />
                  {ticketsLoading && (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                  )}
                </div>
              )}

              <div className="flex text-sm items-center gap-2">
                <label className="text-sm font-medium text-gray-700">Ticket:</label>
                <div className="min-w-[150px]">
                  <DropDown
                    selectedValue={selectedTicket}
                    options={ticketOptions}
                    setValue={setSelectedTicket}
                  />
                </div>
                {ticketsLoading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
                )}
              </div>

              <button
                onClick={() => {
                  loadProgress();
                  setSerialRefreshToogle(!serialRefreshToogle);
                }}
                disabled={!selectedTicket || progressLoading}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {progressLoading ? 'Refreshing...' : 'Refresh'}
              </button>

              <div className="flex items-center gap-2">
                <label className="text-sm text-gray-600">Auto-refresh:</label>
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${autoRefresh ? 'bg-purple-600' : 'bg-gray-300'
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${autoRefresh ? 'translate-x-6' : 'translate-x-1'
                      }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {progressError ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-700">{progressError}</p>
              </div>
            </div>
          ) : !selectedTicket ? (
            <div className="text-center py-8 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7                2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p>Please select a ticket to view progress</p>
            </div>
          ) : progressLoading && !progress ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Loading progress...</p>
            </div>
          ) : progress ? (
            <div className="space-y-6">
              <ProgressBar
                percent={progress.percent}
                status={progress.status}
                currentItem={progress.done}
                totalItems={progress.total}
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Completed</p>
                      <p className="text-2xl font-bold text-green-600">{progress.done.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm">Total Rows</p>
                      <p className="text-2xl font-bold text-blue-600">{progress.total.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <div>
                    <p className="text-gray-500 text-sm">Completion</p>
                    <p className="text-2xl font-bold text-purple-600">{progress.percent.toFixed(1)}%</p>
                  </div>
                </div>
              </div>

              {progress.status === 'Processing' && autoRefresh && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                    <p className="text-blue-700 text-sm">Auto-refreshing every 5 seconds...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No progress data available for this ticket</p>
            </div>
          )}
        </div>

        {/* Serial Data Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Serial Data</h2>
          <SerialTable selectedTicket={selectedTicket?.value} autoRefresh={autoRefresh} serialRefresh={serialRefreshToogle} />
        </div>
      </div>
    );
  };

  // Render tickets page content
  const renderTicketsPage = () => {
    if (!isSuperAdmin) {
      return (
        <div className="max-w-7xl mx-auto">
          <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
            <h2 className="text-3xl font-bold mb-2">
              Access Denied
            </h2>
            <p className="text-lg opacity-90">
              You don't have permission to access this page.
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
            <p className="text-gray-500">
              Only super administrators can manage tickets.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
          <h2 className="text-3xl font-bold mb-2">
            Ticket Management System
          </h2>
          <p className="text-lg opacity-90">
            Manage and track all your support tickets in one place
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Total Tickets</p>
                <p className="text-2xl font-bold text-gray-900">{progressedTickets.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {progressedTickets.filter(t => t.status === 'Pending').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Processing</p>
                <p className="text-2xl font-bold text-gray-900">
                  {progressedTickets.filter(t => t.status === 'Processing').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-t-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {progressedTickets.filter(t => t.status === 'Completed').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'all'
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
            >
              All Tickets
            </button>
            <button
              onClick={() => setFilter('Pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Pending'
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilter('Processing')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Processing'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
            >
              Processing
            </button>
            <button
              onClick={() => setFilter('Completed')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Completed'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
            >
              Completed
            </button>
            <button
              onClick={() => setFilter('Cancelled')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${filter === 'Cancelled'
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
            >
              Cancelled
            </button>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <label className="text-sm font-medium text-gray-700">Company Code:</label>
            <DropDown
              selectedValue={selectedCode}
              options={codeOptions}
              setValue={setSelectedCode}
            />
            {ticketsLoading && (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
            )}
          </div>

          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Create Ticket
          </button>
        </div>

        {/* Create Ticket Form */}
        {showCreateForm && (
          <div className="mb-8">
            <CreateTicketForm
              onSuccess={handleCreateSuccess}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {/* Tickets List */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9              5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
            <p className="text-gray-500">
              {filter === 'all' ? 'Create your first ticket to get started' : `No ${filter} tickets`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTickets.map(ticket => (
              <TicketCard
                key={ticket._id}
                ticket={ticket}
                onEdit={handleEditTicket}
                onDelete={handleDeleteTicket}
              />
            ))}
          </div>
        )}

        {/* Edit Ticket Modal */}
        {editingTicket && (
          <EditTicketModal
            ticket={editingTicket}
            onSuccess={handleEditSuccess}
            onCancel={() => setEditingTicket(null)}
          />
        )}

        {/* Delete Modal */}
        <DeleteModal
          isOpen={deleteModal.isOpen}
          ticketId={deleteModal.ticketId || ''}
          ticketNumber={deleteModal.ticketNumber || ''}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      </div>
    );
  };

  // Render content based on the current path
  const renderContent = () => {
    switch (location.pathname) {
      case '/dashboard':
        return <Home />;

      case '/dashboard/tickets':
        return renderTicketsPage();

      case '/dashboard/clients':
        return <Clients />;

      case '/dashboard/proxies':
        return <ProxiesPage />;

      case '/dashboard/upload-proxies':
        return <UploadProxiesPage />;

      case '/dashboard/register':
        if (!isSuperAdmin) {
          return (
            <div className="max-w-7xl mx-auto">
              <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Access Denied
                </h2>
                <p className="text-lg opacity-90">
                  You don't have permission to access this page.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
                <p className="text-gray-500">
                  Only super administrators can register new users.
                </p>
              </div>
            </div>
          );
        }
        return (
          <div className="max-w-4xl mx-auto">
            <RegisterForm />
          </div>
        );

      case '/dashboard/upload':
        // Only non-superadmin users can access upload
        if (isSuperAdmin) {
          return (
            <div className="max-w-7xl mx-auto">
              <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Access Denied
                </h2>
                <p className="text-lg opacity-90">
                  You don't have permission to access this page.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
                <p className="text-gray-500">
                  This feature is only available for standard users.
                </p>
              </div>
            </div>
          );
        }
        return <UploadPage />;

      case '/dashboard/data':
        // Only non-superadmin users can access data management
        if (isSuperAdmin) {
          return (
            <div className="max-w-7xl mx-auto">
              <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white mb-8">
                <h2 className="text-3xl font-bold mb-2">
                  Access Denied
                </h2>
                <p className="text-lg opacity-90">
                  You don't have permission to access this page.
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
                <p className="text-gray-500">
                  This feature is only available for standard users.
                </p>
              </div>
            </div>
          );
        }
        return (
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 rounded-2xl shadow-xl p-8 text-white">
              <h1 className="text-3xl font-bold mb-2">Data Management</h1>
              <p className="text-lg opacity-90">View and manage uploaded data by ticket</p>
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Uploaded Data</h2>
              <ImeiTable />
            </div>
          </div>
        );

      case '/dashboard/change-password':
        return <ChangePasswordPage />;

      case '/dashboard/tracker':
        return renderTrackerPage();

      default:
        return <Outlet />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-auto">
        {renderContent()}
      </div>
    </div>
  );
}