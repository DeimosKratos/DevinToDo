from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import json
import os
from pathlib import Path

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

class TodoCreate(BaseModel):
    text: str
    priority: str = "B"  # A, B, C
    due_date: Optional[str] = None

class TodoUpdate(BaseModel):
    text: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None
    completed: Optional[bool] = None

class Todo(BaseModel):
    id: str
    text: str
    priority: str
    due_date: Optional[str]
    completed: bool
    created_at: str

DATA_FILE = Path("todos.json")

def load_todos() -> List[dict]:
    """Load todos from file"""
    if not DATA_FILE.exists():
        return []
    try:
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        return []

def save_todos(todos: List[dict]):
    """Save todos to file"""
    with open(DATA_FILE, 'w') as f:
        json.dump(todos, f, indent=2)

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/todos", response_model=List[Todo])
async def get_todos():
    """Get all todos"""
    todos = load_todos()
    return todos

@app.post("/todos", response_model=Todo)
async def create_todo(todo: TodoCreate):
    """Create a new todo"""
    todos = load_todos()
    
    new_id = str(len(todos) + 1)
    while any(t["id"] == new_id for t in todos):
        new_id = str(int(new_id) + 1)
    
    new_todo = {
        "id": new_id,
        "text": todo.text,
        "priority": todo.priority,
        "due_date": todo.due_date,
        "completed": False,
        "created_at": datetime.now().isoformat()
    }
    
    todos.insert(0, new_todo)
    save_todos(todos)
    
    return new_todo

@app.put("/todos/{todo_id}", response_model=Todo)
async def update_todo(todo_id: str, todo_update: TodoUpdate):
    """Update a todo"""
    todos = load_todos()
    
    for i, todo in enumerate(todos):
        if todo["id"] == todo_id:
            if todo_update.text is not None:
                todo["text"] = todo_update.text
            if todo_update.priority is not None:
                todo["priority"] = todo_update.priority
            if todo_update.due_date is not None:
                todo["due_date"] = todo_update.due_date
            if todo_update.completed is not None:
                todo["completed"] = todo_update.completed
            
            todos[i] = todo
            save_todos(todos)
            return todo
    
    raise HTTPException(status_code=404, detail="Todo not found")

@app.delete("/todos/{todo_id}")
async def delete_todo(todo_id: str):
    """Delete a todo"""
    todos = load_todos()
    
    for i, todo in enumerate(todos):
        if todo["id"] == todo_id:
            todos.pop(i)
            save_todos(todos)
            return {"message": "Todo deleted"}
    
    raise HTTPException(status_code=404, detail="Todo not found")
