import { format } from 'date-fns'
import { ja } from 'date-fns/locale'
import { TrashIcon } from '@heroicons/react/24/outline'
import type { Todo } from '../types/todo'
import { RefObject, useState, KeyboardEvent, useEffect, useRef, useLayoutEffect } from 'react'

type Props = {
    todo: Todo
    onToggle: (id: number) => void
    onDelete: (id: number) => void
    isEditing?: boolean
    onEdit?: (newTitle: string) => void
    inputRef?: RefObject<HTMLInputElement>
}

const TodoItem = ({ todo, onToggle, onDelete, isEditing = false, onEdit, inputRef }: Props) => {
    const [editValue, setEditValue] = useState(todo.title)
    const [isRemoving, setIsRemoving] = useState(false)
    const itemRef = useRef<HTMLLIElement>(null)
    
    // useLayoutEffectを使用して最優先でフォーカスを設定
    useLayoutEffect(() => {
        if (isEditing && inputRef?.current) {
            // 即時フォーカス
            requestAnimationFrame(() => {
                inputRef.current!.focus();
                inputRef.current!.setSelectionRange(inputRef.current!.value.length, inputRef.current!.value.length);
            });
        }
    }, [isEditing, inputRef]);

    // フォーカスの保持を確認
    useEffect(() => {
        if (isEditing && inputRef?.current && document.activeElement !== inputRef.current) {
            inputRef.current.focus();
            inputRef.current.setSelectionRange(inputRef.current.value.length, inputRef.current.value.length);
        }
    }, [isEditing, inputRef]);

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' && onEdit) {
            onEdit(editValue)
        } else if (e.key === 'Escape' && onEdit) {
            setEditValue(todo.title)
            onEdit(todo.title)
        }
    }

    const handleBlur = () => {
        if (onEdit) {
            onEdit(editValue)
        }
    }

    const handleDelete = () => {
        setIsRemoving(true)
        onDelete(todo.id)
    }

    const handleToggle = () => {
        onToggle(todo.id)
    }

    return (
        <li className={`todo-item ${isRemoving ? 'removing' : ''}`} ref={itemRef}>
            <div className="todo-content">
                <label className="checkbox-container">
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={handleToggle}
                    />
                    <span className="checkmark"></span>
                </label>
                {isEditing ? (
                    <input
                        type="text"
                        className="edit-todo-input"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onBlur={handleBlur}
                        ref={inputRef}
                        autoFocus={true}
                        data-testid="edit-todo-input"
                        id={`edit-todo-${todo.id}`}
                    />
                ) : (
                    <span className={todo.completed ? 'completed' : ''}>
                        {todo.title}
                    </span>
                )}
            </div>
            <div className="todo-actions">
                <span className="todo-date">
                    追加日: {format(new Date(todo.createdAt), 'yyyy年 M月d日', { locale: ja })}
                </span>
                <button 
                    onClick={handleDelete}
                    className="delete-button"
                    aria-label="タスクを削除"
                >
                    <TrashIcon className="icon" />
                </button>
            </div>
        </li>
    )
}

export default TodoItem
