import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Mail, Search, Trash2, Edit, CheckCircle, XCircle, LogOut, Loader2, PlusCircle, Filter } from 'lucide-react';

// --- Utility Functions ---

/**
 * Custom hook for debouncing a value.
 * @param {any} value - The value to debounce.
 * @param {number} delay - The delay in milliseconds.
 * @returns {any} The debounced value.
 */
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
};

// Function to generate a unique ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Initial mock tasks (pre-loaded data)
const initialTasks = [
    { id: generateId(), title: "Design Landing Page", description: "Create a modern, responsive landing page using Tailwind.", priority: "High", dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], status: "Pending", createdAt: Date.now() },
    { id: generateId(), title: "Setup Database Schema", description: "Define tables and relationships for the task manager.", priority: "Medium", dueDate: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0], status: "Completed", createdAt: Date.now() - 3600000 },
    { id: generateId(), title: "Implement Auth Flow", description: "Set up login and session management using sessionStorage.", priority: "High", dueDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0], status: "Pending", createdAt: Date.now() - 7200000 },
];

// Priority styles map for visual badge
const PRIORITY_STYLES = {
    High: "bg-red-500 text-white",
    Medium: "bg-yellow-500 text-gray-900",
    Low: "bg-green-500 text-white",
};

// Filter options definitions
const FILTER_OPTIONS = [
    { key: "All", label: "All" },
    { key: "Completed", label: "Completed" },
    { key: "Pending", label: "Pending" },
    { key: "High", label: "High Priority" },
    { key: "Medium", label: "Medium Priority" },
    { key: "Low", label: "Low Priority" },
];

// --- Components ---

const Card = ({ children, className = '' }) => (
    <div className={`p-6 bg-white rounded-xl shadow-lg ${className}`}>
        {children}
    </div>
);

const LoginComponent = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e) => {
        e.preventDefault();
        setError('');
        if (email === 'test@nelo.com' && password === 'password') {
            const token = 'mock-jwt-token-' + generateId();
            sessionStorage.setItem('authToken', token);
            onLogin(token);
        } else {
            setError('Invalid credentials. Use test@nelo.com / password');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <Card className="max-w-md w-full">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Task Manager Login</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="test@nelo.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                            placeholder="password"
                        />
                    </div>
                    {error && (
                        <p className="text-sm font-medium text-red-600 p-2 bg-red-50 rounded-lg">{error}</p>
                    )}
                    <button
                        type="submit"
                        className="w-full p-3 mt-4 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-md font-semibold"
                    >
                        Log In
                    </button>
                </form>
            </Card>
        </div>
    );
};

const TaskFormModal = ({ task, onClose, onSave }) => {
    const isEditing = !!task;
    const [formData, setFormData] = useState({
        title: task?.title || '',
        description: task?.description || '',
        priority: task?.priority || 'Medium',
        dueDate: task?.dueDate || '',
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');

        if (!formData.title || !formData.description || !formData.priority || !formData.dueDate) {
            setError('All fields are required.');
            return;
        }

        const newTask = {
            ...formData,
            id: task?.id || generateId(),
            status: task?.status || 'Pending',
            createdAt: task?.createdAt || Date.now(),
        };

        onSave(newTask);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="max-w-lg w-full">
                <h3 className="text-2xl font-semibold text-gray-800 mb-6 border-b pb-2">
                    {isEditing ? 'Edit Task' : 'Create New Task'}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full p-2 border border-gray-300 rounded-lg"
                            placeholder="Task Title"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="3"
                            className="w-full p-2 border border-gray-300 rounded-lg resize-none"
                            placeholder="Detailed description of the task"
                            required
                        ></textarea>
                    </div>
                    <div className="flex space-x-4">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full p-2 border border-gray-300 rounded-lg"
                                required
                            >
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                                min={new Date().toISOString().split('T')[0]}
                                className="w-full p-2 border border-gray-300 rounded-lg"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <p className="text-sm font-medium text-red-600 p-2 bg-red-50 rounded-lg">{error}</p>
                    )}

                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                        >
                            {isEditing ? 'Save Changes' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

const TaskItem = ({ task, onToggleStatus, onEdit, onDelete }) => {
    const isCompleted = task.status === 'Completed';
    const priorityClass = PRIORITY_STYLES[task.priority] || "bg-gray-500 text-white";

    return (
        <Card className={`mb-3 transition-shadow duration-300 hover:shadow-xl ${isCompleted ? 'opacity-70 bg-gray-50' : ''} p-4 sm:p-6 flex flex-col md:flex-row justify-between items-start md:items-center`}>
            <div className="flex-1 min-w-0 mb-3 md:mb-0">
                <h4 className={`text-lg font-semibold truncate ${isCompleted ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {task.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1 mb-2">
                    {task.description.length > 100 ? task.description.substring(0, 97) + '...' : task.description}
                </p>
                <div className="flex flex-wrap items-center space-x-3 text-xs font-medium">
                    <span className={`px-2 py-0.5 rounded-full ${priorityClass}`}>{task.priority}</span>
                    <span className="text-gray-500">
                        Due: <span className="font-mono text-gray-700">{task.dueDate}</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${isCompleted ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {task.status}
                    </span>
                </div>
            </div>

            <div className="flex space-x-2 md:ml-4 flex-shrink-0">
                <button
                    onClick={() => onToggleStatus(task.id)}
                    title={isCompleted ? 'Mark as Pending' : 'Mark as Complete'}
                    className={`p-2 rounded-full transition-colors ${isCompleted ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200' : 'bg-green-100 text-green-600 hover:bg-green-200'}`}
                >
                    {isCompleted ? <XCircle size={18} /> : <CheckCircle size={18} />}
                </button>
                <button
                    onClick={() => onEdit(task)}
                    title="Edit Task"
                    className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
                >
                    <Edit size={18} />
                </button>
                <button
                    onClick={() => onDelete(task.id, task.title)}
                    title="Delete Task"
                    className="p-2 rounded-full bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </Card>
    );
};

const TaskDashboard = ({ onLogout }) => {
    const [tasks, setTasks] = useState(() => {
        const savedTasks = localStorage.getItem('tasks');
        return savedTasks ? JSON.parse(savedTasks) : initialTasks;
    });

    const [searchTerm, setSearchTerm] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState(null);
    const [statusMessage, setStatusMessage] = useState(null);

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    const handleSaveTask = (task) => {
        if (tasks.some(t => t.id === task.id)) {
            setTasks(tasks.map(t => (t.id === task.id ? task : t)));
            setStatusMessage({ type: 'success', text: `Task "${task.title}" updated successfully.` });
        } else {
            setTasks([task, ...tasks]);
            setStatusMessage({ type: 'success', text: `Task "${task.title}" created successfully.` });
        }
        setTimeout(() => setStatusMessage(null), 3000);
    };

    const handleDeleteTask = (taskId, title) => {
        if (window.confirm(`Are you sure you want to delete the task: "${title}"?`)) {
            setTasks(tasks.filter(task => task.id !== taskId));
            setStatusMessage({ type: 'error', text: `Task "${title}" deleted.` });
            setTimeout(() => setStatusMessage(null), 3000);
        }
    };

    const handleToggleStatus = (taskId) => {
        setTasks(tasks.map(task => {
            if (task.id === taskId) {
                const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
                setStatusMessage({ type: 'info', text: `Task status changed to ${newStatus}.` });
                setTimeout(() => setStatusMessage(null), 3000);
                return { ...task, status: newStatus };
            }
            return task;
        }));
    };

    const handleOpenEditModal = (task) => {
        setTaskToEdit(task);
        setIsModalOpen(true);
    };

    const handleOpenCreateModal = () => {
        setTaskToEdit(null);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setTaskToEdit(null);
    };

    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const filteredTasks = useMemo(() => {
        let filtered = tasks;

        if (activeFilter !== 'All') {
            if (activeFilter === 'Completed' || activeFilter === 'Pending') {
                filtered = filtered.filter(task => task.status === activeFilter);
            } else {
                filtered = filtered.filter(task => task.priority === activeFilter);
            }
        }

        if (debouncedSearchTerm) {
            const lowerCaseSearch = debouncedSearchTerm.toLowerCase();
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(lowerCaseSearch) ||
                task.description.toLowerCase().includes(lowerCaseSearch)
            );
        }

        return filtered.sort((a, b) => b.createdAt - a.createdAt);
    }, [tasks, activeFilter, debouncedSearchTerm]);


    const checkPendingTasksAndSimulateEmail = useCallback(() => {
        const today = new Date().toISOString().split('T')[0];
        const pendingHighPriority = tasks.filter(task =>
            task.status === 'Pending' &&
            task.priority === 'High' &&
            task.dueDate === today
        );

        if (pendingHighPriority.length > 0) {
            console.log(`[SIMULATED CRON]: Found ${pendingHighPriority.length} High Priority tasks due today:`, pendingHighPriority.map(t => t.title));
            setStatusMessage({ type: 'warning', text: `${pendingHighPriority.length} High Priority tasks are due today. Mock notification logged to console.` });
            setTimeout(() => setStatusMessage(null), 5000);
        } else {
            console.log("[SIMULATED CRON]: No urgent tasks found for today.");
        }
    }, [tasks]);

    useEffect(() => {
        checkPendingTasksAndSimulateEmail();
        const intervalId = setInterval(checkPendingTasksAndSimulateEmail, 1200000);
        return () => clearInterval(intervalId);
    }, [checkPendingTasksAndSimulateEmail]);


    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            {isModalOpen && (
                <TaskFormModal
                    task={taskToEdit}
                    onClose={handleCloseModal}
                    onSave={handleSaveTask}
                />
            )}

            {statusMessage && (
                <div className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg text-white font-semibold transition-opacity duration-300 ${statusMessage.type === 'success' ? 'bg-green-500' :
                        statusMessage.type === 'error' ? 'bg-red-500' :
                            'bg-blue-500'
                    }`}>
                    {statusMessage.text}
                </div>
            )}

            <header className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-extrabold text-gray-900">Task Dashboard</h1>
                <div className="flex space-x-3">
                    <button
                        onClick={handleOpenCreateModal}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition-colors flex items-center text-sm font-medium"
                    >
                        <PlusCircle size={20} className="mr-2" />
                        New Task
                    </button>
                    <button
                        onClick={onLogout}
                        className="p-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </header>

            <Card className="mb-6 sticky top-0 z-10">
                <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <div className="relative flex-1 min-w-0">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search tasks by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow"
                        />
                    </div>

                    <div className="flex flex-wrap gap-2 flex-shrink-0">
                        <Filter className="text-gray-500 flex-shrink-0 mt-2 sm:mt-0" size={20} />
                       // ...inside TaskDashboard component
                        {FILTER_OPTIONS.map(option => (
                            <button
                                key={option.key}
                                onClick={() => setActiveFilter(option.key)}
                                className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${activeFilter === option.key
                                        // Adjusted selected style for better visibility
                                        ? 'bg-blue-600 text-white shadow-md'
                                        // Adjusted default style to look more like the screenshot
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
                {searchTerm && searchTerm !== debouncedSearchTerm && (
                    <p className="text-sm text-gray-500 mt-2 flex items-center">
                        <Loader2 size={16} className="animate-spin mr-1" />
                        Typing... waiting to search.
                    </p>
                )}
            </Card>

            <section>
                {filteredTasks.length > 0 ? (
                    filteredTasks.map(task => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            onToggleStatus={handleToggleStatus}
                            onEdit={handleOpenEditModal}
                            onDelete={handleDeleteTask}
                        />
                    ))
                ) : (
                    <Card className="text-center py-10 text-gray-500">
                        <Mail size={32} className="mx-auto mb-3 text-gray-400" />
                        <p className="text-xl font-semibold">No tasks match your criteria.</p>
                        <p>Try adjusting your search term or filters.</p>
                    </Card>
                )}
            </section>
        </div>
    );
};

const App = () => {
    const [authToken, setAuthToken] = useState(() => sessionStorage.getItem('authToken'));

    const handleLogin = (token) => {
        setAuthToken(token);
    };

    const handleLogout = () => {
        sessionStorage.removeItem('authToken');
        setAuthToken(null);
    };

    if (!authToken) {
        return <LoginComponent onLogin={handleLogin} />;
    }

    return <TaskDashboard onLogout={handleLogout} />;
};

export default App;