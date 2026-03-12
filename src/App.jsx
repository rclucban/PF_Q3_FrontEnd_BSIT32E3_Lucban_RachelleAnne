import { useState } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:5147/api/todo'; // Default port for dotnet webapi without https

function App() {
  const [state, setState] = useState({
    todos: [],
    isLoading: false,
    error: null,
    newTask: ''
  });

  const updateState = (updates) => {
    setState(prevState => ({ ...prevState, ...updates }));
  };

  const loadData = async () => {
    updateState({ isLoading: true, error: null });
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      updateState({ todos: data, isLoading: false });
    } catch (err) {
      updateState({ error: err.message, isLoading: false });
    }
  };

  const addTodo = async (e) => {
    e.preventDefault();
    if (!state.newTask.trim()) return;

    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: state.newTask, isCompleted: 0 })
      });
      if (!response.ok) throw new Error('Failed to add todo');
      
      updateState({ newTask: '' });
      await loadData(); // Re-load data after adding
    } catch (err) {
      updateState({ error: err.message });
    }
  };

  const toggleTodo = async (id, currentStatus) => {
    const newStatus = currentStatus === 1 ? 0 : 1;
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStatus)
      });
      if (!response.ok) throw new Error('Failed to update todo');
      
      await loadData();
    } catch (err) {
      updateState({ error: err.message });
    }
  };

  const deleteTodo = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete todo');
      
      await loadData();
    } catch (err) {
      updateState({ error: err.message });
    }
  };

  return (
    <div className="todo-container">
      <h1>Todo Planner</h1>
      
      <div className="controls">
        <button className="btn-load" onClick={loadData} disabled={state.isLoading}>
          {state.isLoading ? 'Loading...' : 'Load Data'}
        </button>
      </div>

      <form onSubmit={addTodo} className="add-todo-form">
        <input 
          type="text" 
          value={state.newTask} 
          onChange={(e) => updateState({ newTask: e.target.value })}
          placeholder="What needs to be done?"
        />
        <button type="submit">Add Todo</button>
      </form>

      {state.error && <p className="error-message">Error: {state.error}</p>}

      <ul className="todo-list">
        {state.todos.map(todo => (
          <li key={todo.id} className={todo.isCompleted ? 'completed' : ''}>
            <span onClick={() => toggleTodo(todo.id, todo.isCompleted)}>
              {todo.task}
            </span>
            <button className="btn-delete" onClick={() => deleteTodo(todo.id)}>Delete</button>
          </li>
        ))}
      </ul>
      
      {!state.isLoading && state.todos.length === 0 && (
        <p className="empty-state">No todos found. Click "Load Data" to see your list.</p>
      )}
    </div>
  )
}

export default App
