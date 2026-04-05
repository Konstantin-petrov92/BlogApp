import React, { useState } from "react";
import MyButton from "../MyButton";
import classes from "../Registr/Register.module.css";

export default function MyRegist(props) {
  const [log, setLog] = useState("");
  const [pass, setPass] = useState("");

  const newUser = {
    // id: id++,
    log,
    pass,
  };

  const logPass = (e, log, pass) => {
    e.preventDefault();
    // if ((log = " ") || (pass = " ")) {
    //   console.log("Заполните поля");
    // } else {
    fetch("http://localhost:3001/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    })
      .then((response) => response.json())
      .then((data) => console.log("Пользователь успешно добавлен", data))
      .catch((error) => console.error("ошибка", error));
    console.log(
      `Добавлен пользователь с данными Логин = ${log}, Пароль = ${pass}`
    );
    console.log(newUser);

    // e.preventDefault();
  };

  const requestURL = "http://localhost:3001/users";

  //-------------- Работа с XHR (HMLHttpRequest) ---------------

  function sendRequest(method, url, body = null) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      //GET - для получения данных, POST - для отправки/создания данных

      xhr.open(method, url); // Метод  open создает новое соединение с сервером (подготавливает запрос), Первый параметр отвечает за действие, второй за сылку над которой действие происзводится

      xhr.responseType = "json"; // responseType позволяет нам заведомо сказать, что необходимо преобразовать данные в объект

      //   xhr.setRequestHeader('Content-Type', 'application/json')
      //Метод setRequestHeader(type, value) - Нужен для обозначения заголовка отправляемого контента, вызывается только после метода open (Который иннициализирует запрос) и перед методом send (который отправляет запрос на сервер)

      xhr.onload = () => {
        // onload - это метод события (как onclick), позволяет запустить функцию или блок кода после полной загрузки веб-страницы.
        if (xhr.status >= 400) {
          reject(`Неудалось загрузить контент, ошибка ${xhr.status}`);
        } else {
          resolve(xhr.response);
        } // Выводим respons (загруженные данные от open) в консоли
        //(В ответ на запрос мы всегда получаем !строку! т.к. данные передаются по сети только в строчном виде)
        // Для преобразования полученных строчных данных мы используем метод parse(разбирать, от сюда идет сленг "Парсить объекты") у глобального объекта JSON - JSON.parse(xhr.response);
      };

      xhr.onerror = () => {
        reject(xhr.response);
      };

      xhr.send(JSON.stringify(body)); // Отправка запроса, для работы с методом POST(отправки данных) необходимо указать какие данные мы отправляем
    });
  }

  //   sendRequest("GET", requestURL)
  //     .then((value) => console.log(value))
  //     .catch((err) => console.log(err));

  const body = {
    name: "Kristina_2",
    pass: 111111111111,
  };

  //   sendRequest("GET", requestURL, body)
  //     .then((data) => console.log(data))
  //     .catch((err) => console.log(err));

  // ---------------- работа с Fetch запросами ---------------------

  //Метод Fetch - более новая технология выполнения сетевых запросов
  //По умолчанию возвращает промис
  //По умолчанию выполняет метод "GET"

  //   function sendRequest_1(method, url, body = null) {
  //     const headers = {
  //       "Content-Type": "application/json",
  //     };
  //     return fetch(url, {
  //       method: method,
  //       // body: JSON.stringify(body),
  //       headers: headers,
  //     }).then((response) => {
  //       if (response.ok) {
  //         return response.json();
  //       }
  //       return response.json().then((error) => {
  //         const e = new Error("Что-то пошло не так");
  //         e.data = error;
  //         throw e;
  //       });
  //     });
  //   }

  //   sendRequest_1("GET", requestURL, body)
  //     .then((value) => console.log(value))
  //     .catch((err) => console.log(err));

  //Заметка* - Для работы с Fetch запросами нужно писать два разных запроса на GET и POST, для GET запроса не указываются body

  //--------------------- !Доработать удаление пользователя! -----------------

  function funTest(e) {
    e.preventDefault();
    fetch("http://localhost:3001/users")
      .then((response) => response.json())
      .then((data) => console.log(data))
      .catch((error) => console.log(error));
  }

  return (
    <>
      <form className={classes.style__form}>
        <h3>Авторизация</h3>
        <input
          type="text"
          placeholder="Введите логин"
          value={log}
          onChange={(e) => setLog(e.target.value)}
        />
        <input
          type="text"
          placeholder="Введите пароль"
          value={pass}
          onChange={(e) => setPass(e.target.value)}
        />
        <MyButton onClick={logPass}>Вход</MyButton>
        <MyButton onClick={funTest}>Вывод базы данных</MyButton>
      </form>
    </>
  );
}
