DROP TABLE IF EXISTS teachers;
CREATE TABLE teachers (
  id SERIAL PRIMARY KEY,
  user_id INT,
  teacher_id VARCHAR(50),
  full_name VARCHAR(100),
  contact_number VARCHAR(20),
  subject VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


INSERT INTO teachers(user_id, teacher_id, full_name, contact_number, subject) 
VALUES 
  (1, 'T-1001', 'Mr. John Smith', '555-0101', 'Mathematics'),
  (2, 'T-1002', 'Ms. Jane Doe', '555-0102', 'English');


  SELECT * FROM teachers;




INSERT INTO students(name,email,password),
VALUES("Khizar",khizar@gmail.com,764234)


SELECT * FROM students,