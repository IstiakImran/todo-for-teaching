'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Loader2, ListTodo } from 'lucide-react';
import { getTodos, createTodo, updateTodo, deleteTodo } from '@/lib/api';

export default function Home() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const res = await getTodos();
      if (res.success) {
        setTodos(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch todos:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    setSubmitting(true);
    try {
      const res = await createTodo({ title: newTodo });
      if (res.success) {
        setTodos([res.data, ...todos]);
        setNewTodo('');
      }
    } catch (err) {
      console.error('Failed to add todo:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      const res = await updateTodo(id, { completed: !completed });
      if (res.success) {
        setTodos(todos.map(t => t._id === id ? res.data : t));
      }
    } catch (err) {
      console.error('Failed to toggle todo:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await deleteTodo(id);
      if (res.success) {
        setTodos(todos.filter(t => t._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete todo:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-emerald-500/20 p-2 rounded-xl">
            <ListTodo className="text-emerald-500 w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Quest List</h1>
        </div>

        {/* Input Area */}
        <form onSubmit={handleAdd} className="relative mb-8">
          <input
            type="text"
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            placeholder="Add a new quest..."
            className="w-full bg-zinc-950/50 border border-zinc-800 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all placeholder:text-zinc-600"
          />
          <button
            type="submit"
            disabled={submitting || !newTodo.trim()}
            className="absolute right-2 top-2 bottom-2 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-black p-2 px-4 rounded-xl font-bold transition-colors flex items-center justify-center"
          >
            {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
          </button>
        </form>

        {/* Todo List */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-10 opacity-50">
              <Loader2 className="w-8 h-8 animate-spin mb-2" />
              <p>Summoning quests...</p>
            </div>
          ) : todos.length === 0 ? (
            <div className="text-center py-10 opacity-50 italic">
              <p>No quests found. Start your journey!</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo._id}
                className="group flex items-center gap-4 bg-zinc-950/30 hover:bg-zinc-800/40 border border-zinc-800/50 rounded-2xl p-4 transition-all"
              >
                <button
                  onClick={() => handleToggle(todo._id, todo.completed)}
                  className="transition-transform active:scale-90"
                >
                  {todo.completed ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                  ) : (
                    <Circle className="w-6 h-6 text-zinc-600 group-hover:text-zinc-400" />
                  )}
                </button>
                <span className={`flex-1 font-medium transition-all ${todo.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                  {todo.title}
                </span>
                <button
                  onClick={() => handleDelete(todo._id)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-lg text-zinc-600 hover:text-red-500 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Stats */}
        <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-between items-center text-sm text-zinc-500">
          <p>{todos.filter(t => !t.completed).length} pending quests</p>
          <p>{todos.filter(t => t.completed).length} completed</p>
        </div>
      </div>
    </div>
  );
}
