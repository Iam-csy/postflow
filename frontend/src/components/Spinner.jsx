import React from 'react';
import styles from './Spinner.module.css';

const Spinner = ({ text = 'Loading…' }) => (
  <div className={styles.wrapper}>
    <div className={styles.dot}></div>
    <span className={styles.text}>{text}</span>
  </div>
);

export default Spinner;
