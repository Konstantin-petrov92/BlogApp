import React from "react";
import classes from ".//btn.module.css";

export default function MyButton({ children, ...props }) {
  return (
    <button {...props} className={classes.btn}>
      {children}
    </button>
  );
}
