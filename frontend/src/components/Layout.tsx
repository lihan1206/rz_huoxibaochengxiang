import React from 'react';
import { Layout, Menu, Button } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    ExperimentOutlined,
    LogoutOutlined,
    LineChartOutlined,
    DashboardOutlined,
    FilePdfOutlined,
    TeamOutlined,
    SafetyCertificateOutlined
} from '@ant-design/icons';

const { Header, Content, Sider } = Layout;

const AppLayout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const onLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <Sider breakpoint="lg" collapsedWidth="0">
                <div style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                    活细胞成像类器官药物毒性实时评价系统
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={[
                        {
                            key: '/experiments',
                            icon: <ExperimentOutlined />,
                            label: '实验管理',
                            onClick: () => navigate('/experiments'),
                        },
                        {
                            key: '/toxicity',
                            icon: <LineChartOutlined />,
                            label: '毒性评估',
                            onClick: () => navigate('/toxicity'),
                        },
                        {
                            key: '/realtime',
                            icon: <DashboardOutlined />,
                            label: '实时监控',
                            onClick: () => navigate('/realtime'),
                        },
                        {
                            key: '/reports',
                            icon: <FilePdfOutlined />,
                            label: '分析报告',
                            onClick: () => navigate('/reports'),
                        },
                        {
                            key: '/users',
                            icon: <TeamOutlined />,
                            label: '用户管理',
                            onClick: () => navigate('/users'),
                        },
                        {
                            key: '/audit',
                            icon: <SafetyCertificateOutlined />,
                            label: '系统日志',
                            onClick: () => navigate('/audit'),
                        },
                    ]}
                />
            </Sider>
            <Layout>
                <Header style={{ padding: '0 24px', background: '#fff', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16 }}>
                    <span>欢迎，{user.username} ({user.role})</span>
                    <Button type="text" icon={<LogoutOutlined />} onClick={onLogout}>退出登录</Button>
                </Header>
                <Content style={{ margin: '24px 16px 0', overflow: 'initial' }}>
                    <div style={{ padding: 24, textAlign: 'left', background: '#fff', borderRadius: 8, minHeight: 360 }}>
                        <Outlet />
                    </div>
                </Content>
            </Layout>
        </Layout>
    );
};

export default AppLayout;
