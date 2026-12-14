
import { useEffect, useState } from "react";

import {
  CheckCircle2,
  Clock3,
  ListTodo,
  Pencil,
  Trash2,
  Search,
  CalendarDays,
  ArrowUpDown,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import AddTaskModal from "./components/AddTaskModal";
import EditTaskModal from "./components/EditTaskModal";

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from "./services/taskService";

function App() {
  const [tasks, setTasks] = useState([]);
  const [activeSection, setActiveSection] = useState("Overview");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  const [isSavingTask, setIsSavingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Convert technical errors into user-friendly messages
  const getFriendlyError = (err, action) => {
    if (err instanceof TypeError) {
      return "Unable to connect to the server. Please check that your Django server is running and try again.";
    }

    const message = err?.message || "";

    if (message.includes("Failed to")) {
      return `We couldn't ${action}. Please try again.`;
    }

    return (
      message ||
      `Something went wrong while trying to ${action}.`
    );
  };

  // Retrieve tasks from Django API
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const data = await getTasks();
        setTasks(data);
      } catch (err) {
        setError(getFriendlyError(err, "load your tasks"));
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, []);

  
// Create a new task
const handleAddTask = async (taskData) => {
  if (isSavingTask) return;

  setIsSavingTask(true);

  try {
    const newTask = await createTask(taskData);

    setTasks((prevTasks) => [newTask, ...prevTasks]);
    setIsModalOpen(false);
    setError("");
  } catch (err) {
    setError(getFriendlyError(err, "create this task"));
  } finally {
    setIsSavingTask(false);
  }
};

// Edit an existing task
const handleEditTask = async (taskData) => {
  if (isSavingTask || !editingTask) return;

  setIsSavingTask(true);

  try {
    const updatedTask = await updateTask(
      editingTask.id,
      taskData
    );

    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );

    setEditingTask(null);
    setError("");
  } catch (err) {
    setError(getFriendlyError(err, "update this task"));
  } finally {
    setIsSavingTask(false);
  }
};

// Complete or reactivate a task
const handleToggleComplete = async (task) => {
  if (updatingTaskId !== null) return;

  setUpdatingTaskId(task.id);

  try {
    const updatedTask = await updateTask(task.id, {
      is_completed: !task.is_completed,
    });

    setTasks((prevTasks) =>
      prevTasks.map((item) =>
        item.id === updatedTask.id ? updatedTask : item
      )
    );

    setError("");
  } catch (err) {
    setError(getFriendlyError(err, "update the task status"));
  } finally {
    setUpdatingTaskId(null);
  }
};

// Delete a task
const handleDeleteTask = async (taskId) => {
  if (deletingTaskId !== null) return;

  const confirmed = window.confirm(
    "Are you sure you want to delete this task?"
  );

  if (!confirmed) return;

  setDeletingTaskId(taskId);

  try {
    await deleteTask(taskId);

    setTasks((prevTasks) =>
      prevTasks.filter((task) => task.id !== taskId)
    );

    setError("");
  } catch (err) {
    setError(getFriendlyError(err, "delete this task"));
  } finally {
    setDeletingTaskId(null);
  }
};


  // Dashboard statistics
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) => task.is_completed
  ).length;

  const activeTasks = totalTasks - completedTasks;

  // Filter tasks by navigation section
  const sectionTasks = tasks.filter((task) => {
    if (
      activeSection === "Active Tasks" ||
      activeSection === "Overview"
    ) {
      return !task.is_completed;
    }

    if (activeSection === "Completed") {
      return task.is_completed;
    }

    return true;
  });

  // Search tasks by title or description
  const searchedTasks = sectionTasks.filter((task) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      task.title.toLowerCase().includes(search) ||
      (task.description || "").toLowerCase().includes(search)
    );
  });

  // Priority ranking for sorting
  const priorityRank = {
    high: 3,
    medium: 2,
    low: 1,
  };

  // Sort tasks
  const filteredTasks = [...searchedTasks].sort((a, b) => {
    switch (sortBy) {
      case "oldest":
        return new Date(a.created_at) - new Date(b.created_at);

      case "title-asc":
        return a.title.localeCompare(b.title);

      case "title-desc":
        return b.title.localeCompare(a.title);

      case "due-date":
        if (!a.due_date && !b.due_date) return 0;
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;

        return new Date(a.due_date) - new Date(b.due_date);

      case "priority": {
        const priorityA =
          priorityRank[a.priority || "medium"] || 2;

        const priorityB =
          priorityRank[b.priority || "medium"] || 2;

        return priorityB - priorityA;
      }

      case "newest":
      default:
        return new Date(b.created_at) - new Date(a.created_at);
    }
  });

  // Format date for display
  const formatDate = (date) => {
    if (!date) return "No date set";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-GB",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  // Get today's date in YYYY-MM-DD format
  const getDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const todayString = getDateString(new Date());

  const nextWeekDate = new Date();
  nextWeekDate.setDate(nextWeekDate.getDate() + 7);

  const nextWeekString = getDateString(nextWeekDate);

  // Find overdue tasks
  const overdueTasks = tasks.filter(
    (task) =>
      task.due_date &&
      !task.is_completed &&
      task.due_date < todayString
  );

  // Find tasks due within the next 7 days
  const upcomingTasks = tasks.filter(
    (task) =>
      task.due_date &&
      !task.is_completed &&
      task.due_date >= todayString &&
      task.due_date <= nextWeekString
  );

  // Format creation date
  const formatCreatedDate = (date) => {
    if (!date) return "Unknown";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Priority badge styling
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700";

      case "low":
        return "bg-blue-100 text-blue-700";

      case "medium":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8F8] md:flex-row">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      <main className="min-w-0 w-full flex-1 p-4 sm:p-6 lg:p-10">
        {/* Page heading */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#090604]">
              {activeSection === "Overview"
                ? "Dashboard Overview"
                : activeSection}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage your daily activities and stay productive.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="rounded-xl bg-[#A02902] px-5 py-3 text-sm font-semibold text-white hover:bg-[#591302]"
          >
            + Add New Task
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              className="shrink-0 font-semibold hover:text-red-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Dashboard statistics */}
        {activeSection === "Overview" && (
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              title="Total Tasks"
              value={totalTasks}
              description="All tasks created"
              icon={ListTodo}
              iconBg="bg-orange-100"
              iconColor="text-orange-700"
            />

            <StatCard
              title="Active Tasks"
              value={activeTasks}
              description="Tasks still in progress"
              icon={Clock3}
              iconBg="bg-yellow-100"
              iconColor="text-yellow-700"
            />

            <StatCard
              title="Completed Tasks"
              value={completedTasks}
              description="Tasks successfully completed"
              icon={CheckCircle2}
              iconBg="bg-green-100"
              iconColor="text-green-700"
            />

            <StatCard
              title="Overdue Tasks"
              value={overdueTasks.length}
              description="Tasks past their due date"
              icon={Clock3}
              iconBg="bg-red-100"
              iconColor="text-red-600"
            />

            <StatCard
              title="Due This Week"
              value={upcomingTasks.length}
              description="Tasks due within 7 days"
              icon={CalendarDays}
              iconBg="bg-orange-100"
              iconColor="text-orange-600"
            />
          </div>
        )}

        {/* Search and sorting */}
        <section className="mb-6 flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search tasks by title or description..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-orange-600"
            />
          </div>

          <div className="flex items-center gap-3">
            <ArrowUpDown size={18} className="text-gray-500" />

            <label
              htmlFor="sortTasks"
              className="text-sm text-gray-600"
            >
              Sort by:
            </label>

            <select
              id="sortTasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-orange-600"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="due-date">Due date</option>
              <option value="priority">Priority (High to Low)</option>
              <option value="title-asc">Title A–Z</option>
              <option value="title-desc">Title Z–A</option>
            </select>
          </div>
        </section>

        {/* Overdue Tasks */}
        {overdueTasks.length > 0 && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5">
            <h3 className="mb-3 font-semibold text-red-700">
              Overdue Tasks
            </h3>

            <div className="space-y-3">
              {overdueTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {task.title}
                    </p>

                    <p className="text-sm text-red-600">
                      Due: {formatDate(task.due_date)}
                    </p>
                  </div>

                  <span className="text-xs font-semibold text-red-600">
                    Overdue
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Tasks */}
        {upcomingTasks.length > 0 && (
          <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 p-5">
            <h3 className="mb-3 font-semibold text-orange-700">
              Upcoming Tasks
            </h3>

            <div className="space-y-3">
              {upcomingTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-medium text-gray-800">
                      {task.title}
                    </p>

                    <p className="text-sm text-orange-600">
                      Due: {formatDate(task.due_date)}
                    </p>
                  </div>

                  <span className="text-xs font-semibold text-orange-600">
                    Upcoming
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Task list */}
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-[#090604]">
              {activeSection === "Overview"
                ? "Active Tasks"
                : activeSection}
            </h2>

            <span className="text-sm text-gray-500">
              {filteredTasks.length} tasks
            </span>
          </div>

          {isLoading ? (
            <p className="py-8 text-center text-gray-500">
              Loading tasks...
            </p>
          ) : filteredTasks.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              {searchTerm
                ? "No tasks match your search."
                : "No tasks found in this section."}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => {
                const isOverdue =
                  task.due_date &&
                  !task.is_completed &&
                  task.due_date < todayString;

                const priority = task.priority || "medium";

                return (
                  <div
                    key={task.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-100 p-4"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(task)}
                        disabled={updatingTaskId === task.id}
                        title={
                          task.is_completed
                            ? "Mark as active"
                            : "Mark as completed"
                        }
                        className={`mt-1 ${
                          task.is_completed
                            ? "text-green-600"
                            : "text-gray-400 hover:text-green-600"
                        }`}
                      >
                        <CheckCircle2 size={22} />
                      </button>

                      <div className="min-w-0">
                        <h3
                          className={`font-medium ${
                            task.is_completed
                              ? "text-gray-400 line-through"
                              : "text-gray-900"
                          }`}
                        >
                          {task.title}
                        </h3>

                        {task.description && (
                          <p className="mt-1 text-sm text-gray-500">
                            {task.description}
                          </p>
                        )}

                        {/* Priority and status badges */}
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(
                              priority
                            )}`}
                          >
                            {priority.charAt(0).toUpperCase() +
                              priority.slice(1)}{" "}
                            Priority
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              task.is_completed
                                ? "bg-green-100 text-green-700"
                                : "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {task.is_completed ? "Completed" : "Active"}
                          </span>
                        </div>

                        {/* Task dates */}
                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <CalendarDays size={14} />
                            Created: {formatCreatedDate(task.created_at)}
                          </span>

                          <span
                            className={`flex items-center gap-1 ${
                              isOverdue
                                ? "font-semibold text-red-600"
                                : ""
                            }`}
                          >
                            <Clock3 size={14} />
                            Due: {formatDate(task.due_date)}
                            {isOverdue && " (Overdue)"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Edit and delete buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingTask(task)}
                        title="Edit task"
                        className="rounded-lg p-2 text-gray-500 hover:bg-orange-50 hover:text-orange-700"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteTask(task.id)}
                        disabled={deletingTaskId === task.id}
                        title="Delete task"
                        className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Add task modal */}
      {isModalOpen && (
        <AddTaskModal
          onClose={() => setIsModalOpen(false)}
          onAddTask={handleAddTask}
          isSaving={isSavingTask}
        />
      )}

      {/* Edit task modal */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => setEditingTask(null)}
          onSave={handleEditTask}
          isSaving={isSavingTask}
        />
      )}
    </div>
  );
}

export default App;
