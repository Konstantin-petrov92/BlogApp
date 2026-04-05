import React, { useState } from "react";
import classes from "../MyButton/Registr/Register.module.css";
import MyButton from "../MyButton/MyButton";

export default function MyDelUsers() {
  const [id, setId] = useState("");

  const newUser = {
    id,
  };

  const delUser = (e) => {
    e.preventDefault();
    // const usDel = "00000000000000";
    // const us = valueDel;
    // const user = `${log}`;
    fetch(`http://localhost:3001/users/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser),
    })
      // console.log(`Пользователь с ${id} был удален`);
      .then((response) => response.json())
      .then((data) => console.log(`Пользователь ${data.toString()} был удален`))
      .catch((error) => console.log(error + console.log(id)));
  };

  //   const delUser = async (e) => {
  //     e.preventDefault();
  //     try {
  //       await fetch(`http://localhost:3001/users/${id}`, {
  //         method: "DELETE",
  //       });
  //     } catch (err) {
  //       console.log("Не удалось удалить пользователя");
  //     }
  //   };

  return (
    <form className={classes.style__form}>
      <input
        type="text"
        placeholder="Удаление пользователя"
        value={id}
        onChange={(e) => setId(e.target.value)}
      />
      <div>{id}</div>
      <MyButton onClick={delUser}>Удаление</MyButton>
    </form>
  );
}
