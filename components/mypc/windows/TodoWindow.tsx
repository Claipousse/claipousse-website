import { useT } from "@/utils/traductions";
import styles from "./css/TodoWindow.module.css";

export default function TodoWindow() {
  const t = useT();
  const items = [ //written in the traductions files, done ones get crossed out
    { text: t.todo.item1, done: true },
    { text: t.todo.item2, done: false },
    { text: t.todo.item3, done: false },
    { text: t.todo.item4, done: false },
    { text: t.todo.item5, done: true },
  ];
  return (
    <div className={styles.root}>
      <h3 className={styles.title}>{t.todo.title}</h3>
      <ul className={styles.list}>
        {items.map((item, i) => (
          <li
            key={item.text}
            className={`${i === 0 ? styles.priority : ""} ${item.done ? styles.done : ""}`}
          >
            {item.text}
          </li>
        ))}
      </ul>
      <p className={styles.text}>{t.todo.footer}</p>
    </div>
  );
}