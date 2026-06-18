
CREATE TABLE attendance (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status VARCHAR(10) CHECK (status IN ('present', 'absent'))
);
INSERT INTO users (name, email, password, role)
VALUES ('Ali Khan', 'ali@gmail.com', '123456', 'student');

INSERT INTO attendance (user_id, date, status)
VALUES (1, '2026-06-14', 'present');

SELECT * FROM users;
SELECT * FROM attendance;
SELECT * FROM users;
DROP TABLE users;
DROP TABLE attendance;


CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  class_name VARCHAR(50),
  roll_no VARCHAR(20)
);

CREATE TABLE student_attendance (
  id SERIAL PRIMARY KEY,
  student_id INT REFERENCES students(id),
  attendance_date DATE,
  status VARCHAR(10)
);


