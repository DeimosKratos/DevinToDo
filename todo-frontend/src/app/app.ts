import { Component, OnInit, signal, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { environment } from '../environments/environment';

interface Todo {
  id: string;
  text: string;
  priority: string;
  due_date: string | null;
  completed: boolean;
  created_at: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule, DragDropModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  protected readonly title = signal('Todo App');
  
  todos = signal<Todo[]>([]);
  newTodoText = signal('');
  newTodoPriority = signal('B');
  newTodoDueDate = signal<string | null>(null);
  showCompleted = signal(false);
  sortBy = signal('created_at');
  sortOrder = signal('desc');
  theme = signal('auto');
  showDatePicker = signal(false);
  showProfileDropdown = signal(false);
  selectedTodoId = signal<string | null>(null);
  isDragging = signal(false);
  draggedTodoId = signal<string | null>(null);
  announcement = signal('');
  sidebarFilter = signal<'all' | 'scheduled' | 'unscheduled'>('all');
  showSettingsModal = signal(false);
  selectedSettingsTab = signal<'theme'>('theme');
  customThemeColor = signal('#ef4444');

  private apiUrl = environment.apiUrl;

  predefinedThemes = [
    { name: 'Tomato Red', color: '#ef4444', id: 'tomato' },
    { name: 'Ocean Blue', color: '#3b82f6', id: 'blue' },
    { name: 'Mint Green', color: '#10b981', id: 'mint' },
    { name: 'Lavender Purple', color: '#8b5cf6', id: 'lavender' },
    { name: 'Sunset Orange', color: '#f59e0b', id: 'sunset' }
  ];

  filteredTodos = computed(() => {
    let filtered = this.todos();
    
    const sidebarFilter = this.sidebarFilter();
    if (sidebarFilter === 'scheduled') {
      filtered = filtered.filter(todo => todo.due_date !== null);
    } else if (sidebarFilter === 'unscheduled') {
      filtered = filtered.filter(todo => todo.due_date === null);
    }
    
    if (!this.showCompleted()) {
      filtered = filtered.filter(todo => !todo.completed);
    }

    return this.sortTodos(filtered);
  });

  completedTodos = computed(() => {
    let completed = this.todos().filter(todo => todo.completed);
    
    const sidebarFilter = this.sidebarFilter();
    if (sidebarFilter === 'scheduled') {
      completed = completed.filter(todo => todo.due_date !== null);
    } else if (sidebarFilter === 'unscheduled') {
      completed = completed.filter(todo => todo.due_date === null);
    }
    
    return this.sortTodos(completed);
  });

  constructor(private http: HttpClient) {
    this.initializeTheme();
  }

  ngOnInit() {
    this.loadTodos();
    this.applyCustomTheme(this.customThemeColor());
  }

  private initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'auto';
    this.theme.set(savedTheme);
    this.applyTheme();
  }

  private applyTheme() {
    const theme = this.theme();
    const root = document.documentElement;
    
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }

  setTheme(theme: string) {
    this.theme.set(theme);
    localStorage.setItem('theme', theme);
    this.applyTheme();
  }

  private sortTodos(todos: Todo[]): Todo[] {
    const sortBy = this.sortBy();
    const order = this.sortOrder();
    
    return [...todos].sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'priority':
          const priorityOrder = { A: 3, B: 2, C: 1 };
          comparison = priorityOrder[a.priority as keyof typeof priorityOrder] - 
                      priorityOrder[b.priority as keyof typeof priorityOrder];
          break;
        case 'due_date':
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          comparison = new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
          break;
      }
      
      return order === 'asc' ? comparison : -comparison;
    });
  }

  setSortBy(sortBy: string) {
    if (this.sortBy() === sortBy && sortBy !== 'custom') {
      this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortBy.set(sortBy);
      if (sortBy === 'custom') {
        this.sortOrder.set('asc');
      } else {
        this.sortOrder.set('desc');
      }
    }
    this.announceChange(`Sorted by ${sortBy === 'created_at' ? 'date added' : sortBy}`);
  }

  loadTodos() {
    this.http.get<Todo[]>(`${this.apiUrl}/todos`).subscribe({
      next: (todos) => this.todos.set(todos),
      error: (error) => console.error('Error loading todos:', error)
    });
  }

  addTodo() {
    const text = this.newTodoText().trim();
    if (!text) return;

    const todoData = {
      text,
      priority: this.newTodoPriority(),
      due_date: this.newTodoDueDate()
    };

    this.http.post<Todo>(`${this.apiUrl}/todos`, todoData).subscribe({
      next: (todo) => {
        this.todos.update(todos => [todo, ...todos]);
        this.announceChange(`Added todo: ${todo.text}`);
        this.resetForm();
      },
      error: (error) => console.error('Error adding todo:', error)
    });
  }

  toggleTodo(todo: Todo) {
    const updatedTodo = { ...todo, completed: !todo.completed };
    
    this.http.put<Todo>(`${this.apiUrl}/todos/${todo.id}`, { completed: updatedTodo.completed }).subscribe({
      next: (updated) => {
        this.todos.update(todos => 
          todos.map(t => t.id === todo.id ? updated : t)
        );
        this.announceChange(`${updated.completed ? 'Completed' : 'Uncompleted'} todo: ${updated.text}`);
      },
      error: (error) => console.error('Error updating todo:', error)
    });
  }

  deleteTodo(todoId: string) {
    const todo = this.todos().find(t => t.id === todoId);
    this.http.delete(`${this.apiUrl}/todos/${todoId}`).subscribe({
      next: () => {
        this.todos.update(todos => todos.filter(t => t.id !== todoId));
        if (todo) {
          this.announceChange(`Deleted todo: ${todo.text}`);
        }
      },
      error: (error) => console.error('Error deleting todo:', error)
    });
  }

  resetForm() {
    this.newTodoText.set('');
    this.newTodoPriority.set('B');
    this.newTodoDueDate.set(null);
    this.showDatePicker.set(false);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.addTodo();
    }
  }

  toggleDatePicker() {
    this.showDatePicker.update(show => !show);
  }

  setDueDate(date: string) {
    this.newTodoDueDate.set(date);
    this.showDatePicker.set(false);
  }

  clearDueDate() {
    this.newTodoDueDate.set(null);
  }

  toggleProfileDropdown() {
    this.showProfileDropdown.update(show => !show);
  }

  openSettingsModal() {
    this.showSettingsModal.set(true);
    this.showProfileDropdown.set(false);
  }

  closeSettingsModal() {
    this.showSettingsModal.set(false);
  }

  selectSettingsTab(tab: 'theme') {
    this.selectedSettingsTab.set(tab);
  }

  selectThemeColor(color: string) {
    this.customThemeColor.set(color);
    this.applyCustomTheme(color);
  }

  applyCustomTheme(color: string) {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', color);
    root.style.setProperty('--accent-hover', this.adjustColorBrightness(color, -10));
    root.style.setProperty('--accent-light', this.adjustColorBrightness(color, 90));
  }

  adjustColorBrightness(hex: string, percent: number): string {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.showSettingsModal()) {
      this.closeSettingsModal();
    }
  }

  selectTodo(todoId: string) {
    this.selectedTodoId.set(todoId);
  }

  formatDate(dateString: string | null): string {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString();
  }

  getPriorityColor(priority: string): string {
    switch (priority) {
      case 'A': return '#ef4444'; // Red
      case 'B': return '#f59e0b'; // Amber
      case 'C': return '#3b82f6'; // Blue
      default: return '#6b7280';
    }
  }

  getPriorityLabel(priority: string): string {
    switch (priority) {
      case 'A': return 'Priority A (High)';
      case 'B': return 'Priority B (Medium)';
      case 'C': return 'Priority C (Low)';
      default: return 'No Priority';
    }
  }

  generateCalendarDays(): { date: string, day: number, isCurrentMonth: boolean }[] {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      days.push({
        date: date.toISOString().split('T')[0],
        day: date.getDate(),
        isCurrentMonth: date.getMonth() === month
      });
    }
    
    return days;
  }

  getCurrentMonthYear(): string {
    const now = new Date();
    return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  onTodoDrop(event: CdkDragDrop<Todo[]>) {
    if (this.sortBy() !== 'custom') return;
    
    const todos = this.filteredTodos();
    moveItemInArray(todos, event.previousIndex, event.currentIndex);
    
    this.todos.set([...todos, ...this.completedTodos()]);
    this.announceChange('Todo order updated');
  }

  onDragStart(todoId: string) {
    this.isDragging.set(true);
    this.draggedTodoId.set(todoId);
    if (this.sortBy() !== 'custom') {
      this.setSortBy('custom');
    }
  }

  onDragEnd() {
    this.isDragging.set(false);
    this.draggedTodoId.set(null);
  }

  onTodoKeydown(event: KeyboardEvent, todo: Todo) {
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.selectTodo(todo.id);
        break;
      case 'Delete':
        event.preventDefault();
        this.deleteTodo(todo.id);
        break;
      case 'c':
      case 'C':
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault();
          this.toggleTodo(todo);
        }
        break;
    }
  }

  getTodoAriaLabel(todo: Todo): string {
    const status = todo.completed ? 'completed' : 'incomplete';
    const priority = `${todo.priority} priority`;
    const dueDate = todo.due_date ? `, due ${this.formatDate(todo.due_date)}` : '';
    return `${status} todo: ${todo.text}, ${priority}${dueDate}`;
  }

  getCalendarDayAriaLabel(day: { date: string, day: number, isCurrentMonth: boolean }): string {
    const date = new Date(day.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    const monthName = date.toLocaleDateString('en-US', { month: 'long' });
    return `${dayName}, ${monthName} ${day.day}`;
  }

  setSidebarFilter(filter: 'all' | 'scheduled' | 'unscheduled') {
    this.sidebarFilter.set(filter);
    const filterNames = {
      all: 'all todos',
      scheduled: 'scheduled todos',
      unscheduled: 'unscheduled todos'
    };
    this.announceChange(`Showing ${filterNames[filter]}`);
  }

  getSidebarFilterCount(filter: 'all' | 'scheduled' | 'unscheduled'): number {
    const allTodos = this.todos();
    switch (filter) {
      case 'all':
        return allTodos.length;
      case 'scheduled':
        return allTodos.filter(todo => todo.due_date !== null).length;
      case 'unscheduled':
        return allTodos.filter(todo => todo.due_date === null).length;
      default:
        return 0;
    }
  }

  trackByTodoId(index: number, todo: Todo): string {
    return todo.id;
  }

  private announceChange(message: string) {
    this.announcement.set(message);
    setTimeout(() => this.announcement.set(''), 1000);
  }
}
