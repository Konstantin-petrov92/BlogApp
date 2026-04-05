import React, { useState, useMemo } from "react";
import "./App.css";

// ==========================
// Примитивное "хранилище" данных в памяти
// (имитация бэкенда без реального сервера)
// ==========================

// Начальные пользователи и посты для демонстрации
const initialUsers = [
  {
    id: 1,
    username: "ivan",
    password: "123",
    followers: [2], // id пользователей, которые подписались на ivan
  },
  {
    id: 2,
    username: "anna",
    password: "123",
    followers: [1],
  },
];

const initialPosts = [
  {
    id: 1,
    authorId: 1,
    title: "Мой первый публичный пост",
    content: "Этот пост виден всем пользователям.",
    visibility: "public", // public | request
    tags: ["личное"],
    requestedUserIds: [], // пользователи, запросившие доступ к скрытому посту
  },
  {
    id: 2,
    authorId: 2,
    title: "Пост только по запросу",
    content: "Содержимое видно только после запроса доступа.",
    visibility: "request",
    tags: ["секрет"],
    requestedUserIds: [1],
  },
];

// ==========================
// Вспомогательные компоненты UI
// ==========================

// Простой контейнер для блока
function Card({ title, children }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

// Кнопка
function Button({ children, ...props }) {
  return (
    <button className="btn" {...props}>
      {children}
    </button>
  );
}

// Поле ввода
function Input({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}

// Текстовая область
function TextArea({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea {...props} />
    </label>
  );
}

// ==========================
// Компоненты: регистрация, вход и выход
// ==========================

function AuthSection({ users, onRegister, onLogin, onLogout, currentUser }) {
  // Локальное состояние формы — только для управления вводом
  const [regUsername, setRegUsername] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [error, setError] = useState("");
   // Какой режим сейчас активен: "register" или "login"
  const [mode, setMode] = useState("login");

  // Обработчик регистрации
  const handleRegister = (e) => {
    e.preventDefault();

    // Простая валидация
    if (!regUsername.trim() || !regPassword.trim()) {
      setError("Имя пользователя и пароль обязательны.");
      return;
    }

    // Проверяем, что пользователь с таким именем ещё не существует
    const exists = users.some(
      (u) => u.username.toLowerCase() === regUsername.toLowerCase()
    );
    if (exists) {
      setError("Пользователь с таким именем уже существует.");
      return;
    }

    // Вызываем переданную "вверх" функцию регистрации.
    // Авторизацию нового пользователя выполняем отдельно через форму входа,
    // чтобы не создавать "неполный" объект пользователя.
    onRegister(regUsername.trim(), regPassword.trim());
    setRegUsername("");
    setRegPassword("");
    setError("");
  };

  // Обработчик входа
  const handleLogin = (e) => {
    e.preventDefault();

    // Пытаемся найти пользователя с указанными данными
    const user = users.find(
      (u) =>
        u.username === loginUsername.trim() && u.password === loginPassword
    );

    if (!user) {
      setError("Неверное имя пользователя или пароль.");
      return;
    }

    // Сообщаем родителю, что вход выполнен успешно
    onLogin(user);
    setError("");

    // Очищаем поля формы входа
    setLoginUsername("");
    setLoginPassword("");
  };

  return (
    <Card title=" ">
      {currentUser ? (
        <>
          <p>
            Вы вошли как <strong>{currentUser.username}</strong>
          </p>
          <Button type="button" onClick={onLogout}>
            Выйти из аккаунта
          </Button>
        </>
      ) : (
        <>
          <p>Вы пока не вошли в систему.</p>

          {error && <p className="error">{error}</p>}

          {/* Переключатель между регистрацией и входом */}
          <div className="auth-toggle">
            <button
              type="button"
              className={
                mode === "login" ? "auth-toggle-btn active" : "auth-toggle-btn"
              }
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Вход
            </button>
            <button
              type="button"
              className={
                mode === "register"
                  ? "auth-toggle-btn active"
                  : "auth-toggle-btn"
              }
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Регистрация
            </button>
          </div>

          <div className="auth-forms">
            {mode === "register" && (
              <form onSubmit={handleRegister}>
                <h3>Регистрация</h3>
                <Input
                  label="Имя пользователя"
                  value={regUsername}
                  onChange={(e) => setRegUsername(e.target.value)}
                />
                <Input
                  label="Пароль"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                />
                <Button type="submit">Зарегистрироваться</Button>
              </form>
            )}

            {mode === "login" && (
              <form onSubmit={handleLogin}>
                <h3>Вход</h3>
                <Input
                  label="Имя пользователя"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                />
                <Input
                  label="Пароль"
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <Button type="submit">Войти</Button>
              </form>
            )}
          </div>
        </>
      )}
    </Card>
  );
}

// ==========================
// Компоненты: подписки и список подписчиков
// ==========================

function FollowSection({ users, currentUser, onToggleFollow }) {
  // Если пользователь не вошёл — показываем подсказку
  if (!currentUser) {
    return (
      <Card title="Подписки">
        <p>Чтобы подписываться на пользователей, сначала войдите в систему.</p>
      </Card>
    );
  }

  // Список возможных "целей" подписки — все, кроме текущего
  const otherUsers = users.filter((u) => u.id !== currentUser.id);

  // Определяем, подписан ли текущий пользователь на другого
  const isFollowing = (targetUser) => {
    return targetUser.followers.includes(currentUser.id);
  };

  return (
    <Card title="Подписаться на пользователя">
      {otherUsers.length === 0 ? (
        <p>Других пользователей пока нет.</p>
      ) : (
        <ul className="list">
          {otherUsers.map((user) => (
            <li key={user.id} className="list-item">
              <span>{user.username}</span>
              <Button onClick={() => onToggleFollow(user.id)}>
                {isFollowing(user) ? "Отписаться" : "Подписаться"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function FollowersSection({ users, currentUser }) {
  if (!currentUser) {
    return (
      <Card title="Мои подписчики">
        <p>Войдите, чтобы увидеть своих подписчиков.</p>
      </Card>
    );
  }

  // Находим полные объекты подписчиков по их id.
  // Если у текущего пользователя по какой-то причине нет поля followers,
  // подменяем его на пустой массив, чтобы избежать ошибок.
  const followerIds = currentUser.followers || [];
  const followers = users.filter((u) => followerIds.includes(u.id));

  return (
    <Card title="Мои подписчики">
      {followers.length === 0 ? (
        <p>На вас пока никто не подписан.</p>
      ) : (
        <ul className="list">
          {followers.map((user) => (
            <li key={user.id} className="list-item">
              {user.username}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ==========================
// Компоненты: посты, фильтрация по тегам и комментарии
// ==========================

function PostForm({ currentUser, onCreatePost }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [visibility, setVisibility] = useState("public");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentUser) return;

    // Преобразуем строку с тегами в массив
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    // Передаём данные "наверх"
    onCreatePost({
      title: title.trim(),
      content: content.trim(),
      tags,
      visibility,
    });

    setTitle("");
    setContent("");
    setTagsInput("");
    setVisibility("public");
  };

  if (!currentUser) {
    return (
      <Card title="Создание поста">
        <p>Войдите в систему, чтобы создавать посты.</p>
      </Card>
    );
  }

  return (
    <Card title="Создание поста">
      <form onSubmit={handleSubmit}>
        <Input
          label="Заголовок"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <TextArea
          label="Текст поста"
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <Input
          label="Теги (через запятую)"
          value={tagsInput}
          onChange={(e) => setTagsInput(e.target.value)}
        />
        <label className="field">
          <span>Видимость поста</span>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
          >
            <option value="public">Публичный</option>
            <option value="request">Только по запросу</option>
          </select>
        </label>
        <Button type="submit">Создать пост</Button>
      </form>
    </Card>
  );
}

function PostList({
  users,
  posts,
  currentUser,
  filterTag,
  onChangeFilterTag,
  onRequestAccess,
  comments,
  onAddComment,
}) {
  // Вычисляем список постов с учётом фильтра по тегу
  const filteredPosts = useMemo(() => {
    if (!filterTag.trim()) return posts;
    const tag = filterTag.trim().toLowerCase();
    return posts.filter((p) =>
      p.tags.some((t) => t.toLowerCase().includes(tag))
    );
  }, [posts, filterTag]);

  const getAuthorName = (authorId) => {
    const user = users.find((u) => u.id === authorId);
    return user ? user.username : "Неизвестный автор";
  };

  const getCommentsForPost = (postId) =>
    comments.filter((c) => c.postId === postId);

  return (
    <Card title="Посты">
      <label className="field">
        <span>Фильтр по тегу</span>
        <input
          placeholder="Например: личное"
          value={filterTag}
          onChange={(e) => onChangeFilterTag(e.target.value)}
        />
      </label>

      {filteredPosts.length === 0 ? (
        <p>Посты не найдены.</p>
      ) : (
        <ul className="posts">
          {filteredPosts.map((post) => {
            const isPublic = post.visibility === "public";
            const isOwner = currentUser && currentUser.id === post.authorId;
            const hasRequested =
              currentUser && post.requestedUserIds.includes(currentUser.id);

            return (
              <li key={post.id} className="post">
                <div className="post-header">
                  <h3>{post.title}</h3>
                  <span className="post-author">
                    Автор: {getAuthorName(post.authorId)}
                  </span>
                </div>

                {/* 
                  Логика отображения содержимого:
                  - Публичный пост видят все;
                  - "Только по запросу" полностью видит только автор;
                  - Остальные видят заглушку и кнопку "Запросить доступ". 
                */}
                {isPublic || isOwner || hasRequested ? (
                  <p className="post-content">{post.content}</p>
                ) : (
                  <p className="post-content">
                    Это скрытый пост. Запросите доступ у автора.
                  </p>
                )}

                <p className="post-tags">
                  Теги:{" "}
                  {post.tags.length > 0 ? post.tags.join(", ") : "нет тегов"}
                </p>

                {post.visibility === "request" && !isOwner && currentUser && (
                  <Button onClick={() => onRequestAccess(post.id)}>
                    {hasRequested
                      ? "Доступ уже запрошен"
                      : "Запросить доступ к посту"}
                  </Button>
                )}

                {/* Блок комментариев */}
                <CommentsBlock
                  postId={post.id}
                  comments={getCommentsForPost(post.id)}
                  users={users}
                  currentUser={currentUser}
                  onAddComment={onAddComment}
                />
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function CommentsBlock({ postId, comments, users, currentUser, onAddComment }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentUser || !text.trim()) return;
    onAddComment(postId, text.trim());
    setText("");
  };

  const getAuthorName = (authorId) => {
    const user = users.find((u) => u.id === authorId);
    return user ? user.username : "Неизвестный пользователь";
  };

  return (
    <div className="comments">
      <h4>Комментарии</h4>
      {comments.length === 0 ? (
        <p>Комментариев пока нет.</p>
      ) : (
        <ul className="comments-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <span className="comment-author">
                {getAuthorName(c.authorId)}:
              </span>{" "}
              <span>{c.text}</span>
            </li>
          ))}
        </ul>
      )}

      {currentUser ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <input
            placeholder="Ваш комментарий..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit">Добавить</Button>
        </form>
      ) : (
        <p>Войдите, чтобы оставлять комментарии.</p>
      )}
    </div>
  );
}

// ==========================
// Главный компонент приложения
// ==========================

function App() {
  // Список всех пользователей
  const [users, setUsers] = useState(initialUsers);

  // Текущий авторизованный пользователь
  const [currentUser, setCurrentUser] = useState(null);

  // Список всех постов
  const [posts, setPosts] = useState(initialPosts);

  // Список всех комментариев
  const [comments, setComments] = useState([]);

  // Текущий фильтр по тегу
  const [filterTag, setFilterTag] = useState("");

  // Регистрация нового пользователя
  const handleRegister = (username, password) => {
    setUsers((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((u) => u.id)) + 1 : 1,
        username,
        password,
        followers: [],
      },
    ]);
  };

  // Установка текущего пользователя после успешного входа
  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  // Выход из аккаунта
  const handleLogout = () => {
    // Сбрасываем текущего пользователя и связанные с ним данные фильтра
    setCurrentUser(null);
    setFilterTag("");
  };

  // Подписка / отписка на пользователя
  const handleToggleFollow = (targetUserId) => {
    if (!currentUser) return;
    setUsers((prev) =>
      prev.map((user) => {
        if (user.id === targetUserId) {
          const isFollower = user.followers.includes(currentUser.id);
          return {
            ...user,
            followers: isFollower
              ? user.followers.filter((id) => id !== currentUser.id)
              : [...user.followers, currentUser.id],
          };
        }
        return user;
      })
    );

    // Обновляем объект currentUser, чтобы актуализировать его подписчиков
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            followers: users.find((u) => u.id === prev.id)?.followers || [],
          }
        : null
    );
  };

  // Создание нового поста текущим пользователем
  const handleCreatePost = ({ title, content, tags, visibility }) => {
    if (!currentUser || !title || !content) return;

    setPosts((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((p) => p.id)) + 1 : 1,
        authorId: currentUser.id,
        title,
        content,
        visibility,
        tags,
        requestedUserIds: [],
      },
    ]);
  };

  // Запрос доступа к скрытому посту
  const handleRequestAccess = (postId) => {
    if (!currentUser) return;
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        if (post.requestedUserIds.includes(currentUser.id)) return post;
        return {
          ...post,
          requestedUserIds: [...post.requestedUserIds, currentUser.id],
        };
      })
    );
  };

  // Добавление комментария к посту
  const handleAddComment = (postId, text) => {
    if (!currentUser) return;
    setComments((prev) => [
      ...prev,
      {
        id: prev.length ? Math.max(...prev.map((c) => c.id)) + 1 : 1,
        postId,
        authorId: currentUser.id,
        text,
      },
    ]);
  };

  return (
    <div className="App">
      <h1>Мини-социальная сеть</h1>

      {/* 
        Блок аутентификации.
        Сюда передаём функции регистрации и входа, а также список пользователей.
      */}
      <AuthSection
        users={users}
        currentUser={currentUser}
        onRegister={handleRegister}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      {/* Остальной функционал доступен только авторизованным пользователям */}
      {currentUser && (
        <>
          {/* Блок подписок и список подписчиков */}
          <div className="grid">
            <FollowSection
              users={users}
              currentUser={currentUser}
              onToggleFollow={handleToggleFollow}
            />
            <FollowersSection users={users} currentUser={currentUser} />
          </div>

          {/* Создание поста и просмотр всех постов */}
          <PostForm currentUser={currentUser} onCreatePost={handleCreatePost} />

          <PostList
            users={users}
            posts={posts}
            currentUser={currentUser}
            filterTag={filterTag}
            onChangeFilterTag={setFilterTag}
            onRequestAccess={handleRequestAccess}
            comments={comments}
            onAddComment={handleAddComment}
          />
        </>
      )}
    </div>
  );
}

export default App;
