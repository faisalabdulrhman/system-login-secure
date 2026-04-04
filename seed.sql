-- إضافة دور admin
INSERT INTO roles (role_name) VALUES ('admin');

-- إضافة صلاحية الدخول للوحة التحكم
INSERT INTO permissions (permission_name) VALUES ('access_dashboard');

-- إضافة مستخدم تجريبي
INSERT INTO users (username, email, password)
VALUES ('admin_user', 'admin@example.com', 'hashed_password_here');

-- ربط المستخدم بالدور
INSERT INTO user_roles (user_id, role_id)
VALUES (1, 1);

-- ربط الدور بالصلاحية
INSERT INTO role_permissions (role_id, permission_id)
VALUES (1, 1);
