-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT '研究员', -- 管理员/研究员/观察员
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建实验表
CREATE TABLE IF NOT EXISTS experiments (
    id SERIAL PRIMARY KEY,
    drug_name VARCHAR(255) NOT NULL,
    concentration DECIMAL(10, 2) NOT NULL,
    concentration_unit VARCHAR(50) DEFAULT 'μM',
    organoid_type VARCHAR(255) NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT '未启动', -- 未启动/进行中/已完成/已停止
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建图像表
CREATE TABLE IF NOT EXISTS images (
    id SERIAL PRIMARY KEY,
    experiment_id INTEGER REFERENCES experiments(id) ON DELETE CASCADE,
    channel VARCHAR(100) NOT NULL, -- 明场/荧光等
    file_path VARCHAR(500) NOT NULL, -- MinIO 中的路径
    capture_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建毒性数据表
CREATE TABLE IF NOT EXISTS toxicity_data (
    id SERIAL PRIMARY KEY,
    experiment_id INTEGER REFERENCES experiments(id) ON DELETE CASCADE,
    time_point_hours DECIMAL(10, 2) NOT NULL,
    survival_rate DECIMAL(5, 2) NOT NULL,
    apoptosis_rate DECIMAL(5, 2) NOT NULL,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建毒性分析结果表 (IC50)
CREATE TABLE IF NOT EXISTS toxicity_analysis (
    id SERIAL PRIMARY KEY,
    experiment_id INTEGER REFERENCES experiments(id) ON DELETE CASCADE,
    ic50_value DECIMAL(10, 4),
    ec50_value DECIMAL(10, 4),
    toxicity_index VARCHAR(50), -- 低/中/高
    analyzed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 创建日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    details TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 插入初始管理员数据，密码均为 123456 的 bcrypt hash (salt rounds 10)
-- $2a$10$QGpkfMMi8EepSYu/O7T58O2vGScBfzx2ldiy1ZUiF97HQxQy6PJhi
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@example.com', '$2a$10$QGpkfMMi8EepSYu/O7T58O2vGScBfzx2ldiy1ZUiF97HQxQy6PJhi', '管理员')
ON CONFLICT (username) DO NOTHING;

INSERT INTO users (username, email, password, role) VALUES 
('researcher1', 'res1@example.com', '$2a$10$QGpkfMMi8EepSYu/O7T58O2vGScBfzx2ldiy1ZUiF97HQxQy6PJhi', '研究员')
ON CONFLICT (username) DO NOTHING;

-- 插入一些演示实验数据
INSERT INTO experiments (drug_name, concentration, organoid_type, start_time, status) VALUES
('顺铂 (Cisplatin)', 10.5, '肺癌类器官', CURRENT_TIMESTAMP - INTERVAL '2 days', '已完成'),
('紫杉醇 (Paclitaxel)', 5.0, '乳腺癌类器官', CURRENT_TIMESTAMP - INTERVAL '1 day', '进行中'),
('阿霉素 (Doxorubicin)', 2.5, '肝癌类器官', NULL, '未启动');

-- 插入一些模拟的存活率数据
INSERT INTO toxicity_data (experiment_id, time_point_hours, survival_rate, apoptosis_rate) VALUES
(1, 0, 100.0, 0.0),
(1, 12, 85.5, 12.0),
(1, 24, 60.2, 35.5),
(1, 48, 25.4, 70.1),
(2, 0, 100.0, 0.0),
(2, 12, 92.0, 5.0);
