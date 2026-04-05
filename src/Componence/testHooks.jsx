import { useState } from "react";
import React from "react";

export default function TestHooks() {
  // ---- 1. useState (дословный перевод - использовать состояние).
  const [counter, setCounter] = useState(0);

  function increment() {
    setCounter(counter + 1);
  }

  function decrement() {
    setCounter(counter - 1);
  }

  return (
    <>
      <h2>Счетчик: {counter}</h2>
      <button onClick={increment}>Увеличить</button>
      <button onClick={decrement}>Уменьшить</button>
    </>
  );
}
