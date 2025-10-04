import { useState, useEffect, useRef } from "react" 
import type { Todo, Workspace } from "./types/todo"
import TodoItem from "./componets/Todoitem"
import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { 
  PlusIcon, 
  CheckIcon, 
  ClipboardDocumentListIcon,
  DocumentIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import './App.css'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [filter, setFilter] = useState<"all" | 'active' | 'completed'>("all")
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null)
  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    { id: 'work', name: '仕事', color: '#4F46E5', taskCount: 0 },
    { id: 'private', name: 'プライベート', color: '#F59E0B', taskCount: 0 },
    { id: 'shopping', name: '買い物リスト', color: '#64748B', taskCount: 0 },
  ])
  const [showAddWorkspace, setShowAddWorkspace] = useState(false)
  const [newWorkspaceName, setNewWorkspaceName] = useState("")
  const [newWorkspaceColor, setNewWorkspaceColor] = useState("#4F46E5")
  const [editingTodoId, setEditingTodoId] = useState<number | null>(null)
  const editingInputRef = useRef<HTMLInputElement>(null)

  // 初期データのロード
  useEffect(() => {
    const storedTodos = localStorage.getItem("todos")
    if (storedTodos) {
      setTodos(JSON.parse(storedTodos))
    }
    
    const storedWorkspaces = localStorage.getItem("workspaces")
    if (storedWorkspaces) {
      setWorkspaces(JSON.parse(storedWorkspaces))
    }
  }, [])

  // ワークスペースごとのタスク数を計算
  useEffect(() => {
    const updatedWorkspaces = workspaces.map(workspace => {
      const count = todos.filter(todo => todo.workspaceId === workspace.id).length
      return {...workspace, taskCount: count}
    })
    setWorkspaces(updatedWorkspaces)
    localStorage.setItem("workspaces", JSON.stringify(updatedWorkspaces))
  }, [todos])

  // Todoデータの保存
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos))
  }, [todos])

  // 編集中のTodoにフォーカスを当てる
  useEffect(() => {
    if (editingTodoId && editingInputRef.current) {
      editingInputRef.current.focus()
    }
  }, [editingTodoId])

  const handleAdd = () => {
    let taskWorkspaceId: string | undefined = selectedWorkspace === null ? undefined : selectedWorkspace;

    // If no workspace is currently selected (e.g., viewing "All Tasks", "Active", or "Completed")
    if (selectedWorkspace === null) {
      // If the current view is "Active" or "Completed" tasks
      if (filter === "active" || filter === "completed") {
        setFilter("all"); // Switch to the "All Tasks" view
      }
      // For tasks added from these global views, they don't belong to a specific workspace
      taskWorkspaceId = undefined;
    }
    // If a workspace *is* selected, taskWorkspaceId remains as selectedWorkspace,
    // and the filter doesn't change.

    const newId = Date.now();
    const newTodo: Todo = {
      id: newId,
      title: "", // Will be focused for editing
      completed: false,
      createdAt: new Date().toISOString(),
      workspaceId: taskWorkspaceId, // Assign the determined workspaceId
    };

    requestAnimationFrame(() => {
      setTodos((prevTodos) => [...prevTodos, newTodo]);
      setEditingTodoId(newId); // Focus the new task for title input
    });
  };

  const handleToggle = (id: number) => {
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? {...todo, completed: !todo.completed} : todo
      )
    )
  }

  const handleDelete = (id: number) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }

  const handleAddWorkspace = () => {
    if (newWorkspaceName.trim() === "") return
    
    const newWorkspace: Workspace = {
      id: `project-${Date.now()}`,
      name: newWorkspaceName,
      color: newWorkspaceColor,
      taskCount: 0
    }
    
    setWorkspaces([...workspaces, newWorkspace])
    setNewWorkspaceName("")
    setShowAddWorkspace(false)
  }

  const handleDeleteWorkspace = (id: string) => {
    setWorkspaces(prev => prev.filter(workspace => workspace.id !== id))
    
    if (selectedWorkspace === id) {
      setSelectedWorkspace(null)
    }
    
    // このワークスペースに関連するタスクを更新
    setTodos(prev => 
      prev.map(todo => 
        todo.workspaceId === id ? {...todo, workspaceId: undefined} : todo
      )
    )
  }

  const handleEditTodo = (id: number, newTitle: string) => {
    if (newTitle.trim() === "") {
      handleDelete(id)
      return
    }
    
    setTodos(prev =>
      prev.map(todo =>
        todo.id === id ? {...todo, title: newTitle} : todo
      )
    )
    setEditingTodoId(null)
  }

  const filteredTodos = todos.filter(todo => {
    const matchesFilter = 
      filter === "all" ? true :
      filter === "completed" ? todo.completed :
      !todo.completed

    const matchesWorkspace = 
      !selectedWorkspace || todo.workspaceId === selectedWorkspace

    return matchesFilter && matchesWorkspace
  }).sort((a, b) => a.id - b.id)

  const activeTodosCount = todos.filter(todo => !todo.completed).length
  const completedTodosCount = todos.filter(todo => todo.completed).length
  const totalTodosCount = todos.length

  // 色のリスト
  const colorOptions = [
    "#4F46E5", // インディゴ
    "#F59E0B", // アンバー 
    "#64748B", // スレート
    "#EF4444", // レッド
    "#10B981", // エメラルド
    "#8B5CF6", // バイオレット
  ]

  // 現在選択中のタイトルとカウント数を取得
  const getCurrentTabInfo = () => {
    if (selectedWorkspace) {
      const workspace = workspaces.find(w => w.id === selectedWorkspace)
      return {
        title: workspace?.name || "",
        count: workspace?.taskCount || 0,
        icon: <div className="workspace-color" style={{ backgroundColor: workspace?.color }}></div>
      }
    } else {
      if (filter === "all") {
        return {
          title: "すべてのタスク",
          count: totalTodosCount,
          icon: <ClipboardDocumentListIcon className="tab-icon" />
        }
      } else if (filter === "active") {
        return {
          title: "未完了",
          count: activeTodosCount,
          icon: <DocumentIcon className="tab-icon" />
        }
      } else {
        return {
          title: "完了済み",
          count: completedTodosCount,
          icon: <CheckIcon className="tab-icon" />
        }
      }
    }
  }

  const tabInfo = getCurrentTabInfo()

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo-section">
          <div className="logo">
            <span>T</span>
          </div>
          <div className="app-info">
            <h1>TodoApp</h1>
            <p>hata shuntaro</p>
          </div>
        </div>

        <div className="sidebar-section">
          <h2>カテゴリー</h2>
          <div className="category-buttons">
            <button 
              className={`category-button ${filter === "all" && !selectedWorkspace ? "active" : ""}`}
              onClick={() => {setFilter("all"); setSelectedWorkspace(null)}}
            >
              <div className="icon-container">
                <ClipboardDocumentListIcon className="icon" />
              </div>
              <span>すべてのタスク</span>
              <span className="count all">{totalTodosCount}</span>
            </button>
            <button 
              className={`category-button ${filter === "active" && !selectedWorkspace ? "active" : ""}`}
              onClick={() => {setFilter("active"); setSelectedWorkspace(null)}}
            >
              <div className="icon-container">
                <DocumentIcon className="icon" />
              </div>
              <span>未完了</span>
              <span className="count">{activeTodosCount}</span>
            </button>
            <button 
              className={`category-button ${filter === "completed" && !selectedWorkspace ? "active" : ""}`}
              onClick={() => {setFilter("completed"); setSelectedWorkspace(null)}}
            >
              <div className="icon-container">
                <CheckIcon className="icon check-icon" />
              </div>
              <span>完了済み</span>
              <span className="count">{completedTodosCount}</span>
            </button>
          </div>
        </div>

        <div className="sidebar-section">
          <h2>ワークスペース</h2>
          <div className="workspace-list">
            {workspaces.map(workspace => (
              <button
                key={workspace.id}
                className={`workspace-button ${selectedWorkspace === workspace.id ? 'active' : ''}`}
                onClick={() => {setSelectedWorkspace(workspace.id); setFilter("all")}}
              >
                <div className="workspace-color" style={{ backgroundColor: workspace.color }}></div>
                <span>{workspace.name}</span>
                <span className="count">{workspace.taskCount}</span>
                <button 
                  className="delete-workspace-button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteWorkspace(workspace.id);
                  }}
                >
                  <XMarkIcon className="icon" />
                </button>
              </button>
            ))}
          </div>
          <button 
            className="add-workspace-button"
            onClick={() => setShowAddWorkspace(true)}
          >
            <div className="icon-container">
              <PlusIcon className="icon" />
            </div>
            <span>新しいワークスペースを追加</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="main-header">
          <div>
            <h2>こんにちは、shuntaroさん 👋</h2>
            <p>{format(new Date(), 'yyyy年 M月d日 EEEE', { locale: ja })}</p>
          </div>
        </header>

        <div className="current-tab-info">
          <div className="tab-icon-container">
            {tabInfo.icon}
          </div>
          <span className="tab-title">{tabInfo.title}</span>
          <div className="tab-count-badge">
            <span>{tabInfo.count}</span>
          </div>
        </div>

        <ul className="todo-list">
          {filteredTodos.length > 0 ? (
            filteredTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                isEditing={todo.id === editingTodoId}
                onEdit={(newTitle) => handleEditTodo(todo.id, newTitle)}
                inputRef={todo.id === editingTodoId ? editingInputRef as React.RefObject<HTMLInputElement> : undefined}
              />
            ))
          ) : (
            <li className="empty-state"></li>
          )}
        </ul>

        <div className="todo-input-container">
          <button className="add-task-button" onClick={handleAdd}>
            <span className="plus-icon"></span>
            <span className="placeholder-text">新しいタスクを入力</span>
          </button>
        </div>
      </main>

      {showAddWorkspace && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>新しいワークスペースを追加</h3>
              <button className="close-button" onClick={() => setShowAddWorkspace(false)}>
                <XMarkIcon className="icon" />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>ワークスペース名</label>
                <input 
                  type="text" 
                  value={newWorkspaceName} 
                  onChange={e => setNewWorkspaceName(e.target.value)}
                  placeholder="ワークスペース名を入力"
                />
              </div>
              <div className="form-group">
                <label>カラー</label>
                <div className="color-picker">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      className={`color-option ${color === newWorkspaceColor ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setNewWorkspaceColor(color)}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-button" onClick={() => setShowAddWorkspace(false)}>
                キャンセル
              </button>
              <button className="add-button" onClick={handleAddWorkspace}>
                追加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App

