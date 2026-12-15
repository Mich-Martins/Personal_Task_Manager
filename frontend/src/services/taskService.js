const API_URL = import.meta.env.VITE_API_URL + "/tasks/";

// Retrieve all tasks
export async function getTasks() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to retrieve tasks");
  }

  return response.json();
}

// Create a new task
export async function createTask(taskData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: taskData.title,
      description: taskData.description,
      is_completed: false,
      due_date: taskData.due_date,
      priority: taskData.priority,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create task");
  }

  return response.json();
}

// Update an existing task
export async function updateTask(taskId, taskData) {
  const response = await fetch(`${API_URL}${taskId}/`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(taskData),
  });

  if (!response.ok) {
    throw new Error("Failed to update task");
  }

  return response.json();
}

// Delete a task
export async function deleteTask(taskId) {
  const response = await fetch(`${API_URL}${taskId}/`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete task");
  }

  return true;
}
