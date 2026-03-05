import React, { useEffect, useState } from 'react';
import { Typography, Table, Select, message, Spin, Tag } from 'antd';
import axios from 'axios';

const { Title } = Typography;
const { Option } = Select;

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
    created_at: string;
}

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);

    // Check current user role from localStorage
    const storedUser = localStorage.getItem('user');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;
    const isAdmin = currentUser?.role === '管理员';

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
        } catch (error) {
            console.error('Failed to fetch users', error);
            if (isAdmin) {
                message.error('无法获取用户列表');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isAdmin) {
            fetchUsers();
        }
    }, [isAdmin]);

    const handleRoleChange = async (userId: number, newRole: string) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`/api/users/${userId}/role`, { role: newRole }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            message.success('角色已更新');
            fetchUsers();
        } catch (error) {
            console.error('Failed to update role', error);
            message.error('更新角色失败');
        }
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
        },
        {
            title: '用户名',
            dataIndex: 'username',
            key: 'username',
        },
        {
            title: '邮箱',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: '创建时间',
            dataIndex: 'created_at',
            key: 'created_at',
            render: (text: string) => new Date(text).toLocaleString(),
        },
        {
            title: '角色',
            dataIndex: 'role',
            key: 'role',
            render: (role: string, record: User) => {
                if (!isAdmin) {
                    return <Tag color="blue">{role}</Tag>;
                }
                return (
                    <Select
                        defaultValue={role}
                        style={{ width: 120 }}
                        onChange={(value) => handleRoleChange(record.id, value)}
                        disabled={record.id === currentUser?.id} // Cannot change own role
                    >
                        <Option value="管理员">管理员</Option>
                        <Option value="研究员">研究员</Option>
                        <Option value="观察员">观察员</Option>
                    </Select>
                );
            },
        },
    ];

    if (!isAdmin) {
        return (
            <div style={{ padding: 24, textAlign: 'center' }}>
                <Title level={2}>用户管理模块</Title>
                <p>只有管理员可以查看和修改系统用户。</p>
            </div>
        );
    }

    return (
        <div>
            <Title level={4} style={{ marginBottom: 24 }}>系统用户管理</Title>
            {loading ? <Spin /> : <Table dataSource={users} columns={columns} rowKey="id" />}
        </div>
    );
};

export default Users;
