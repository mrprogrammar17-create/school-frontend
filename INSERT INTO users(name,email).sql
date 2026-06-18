INSERT INTO users(name,email,password,role)
VALUES('KAMRAN','858585','123456','student');
SELECT * FROM users;

INSERT INTO users (name, email, password, role)
VALUES ('Admin', 'admin@gmail.com', '123456', 'admin');

SELECT * FROM users;

INSERT INTO users (name, email, password, role)
VALUES ('Kamran', 'kamran@gmail.com', '123456', 'student');

INSERT INTO users (name, email, password, role)
VALUES ('Admin', 'admin@gmail.com', '123456', 'admin');

SELECT * FROM users;




SELECT * FROM users;

INSERT INTO attendance (user_id, date, status)
VALUES (1, '2026-06-14', 'absent');

SELECT * FROM attendance;

SELECT 
    users.name,
    COUNT(*) FILTER (WHERE attendance.status = 'present') AS total_present,
    COUNT(*) FILTER (WHERE attendance.status = 'absent') AS total_absent
FROM attendance
JOIN users ON users.id = attendance.user_id
WHERE users.id = 1
GROUP BY users.name;



INSERT INTO attendance (user_id, date, status)
VALUES (2, '2026-06-14', 'present');

SELECT * FROM attendance;



SELECT 
    users.name,
    COUNT(*) FILTER (WHERE attendance.status = 'present') AS total_present,
    COUNT(*) FILTER (WHERE attendance.status = 'absent') AS total_absent
FROM attendance
JOIN users ON users.id = attendance.user_id
WHERE users.id = 2
GROUP BY users.name;

SELECT 
    users.name,
    ROUND(
        (COUNT(*) FILTER (WHERE attendance.status = 'present') * 100.0) 
        / COUNT(*)
    , 2) AS attendance_percentage
FROM attendance
JOIN users ON users.id = attendance.user_id
WHERE users.id = 2
GROUP BY users.name;


SELECT * FROM attendance;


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




