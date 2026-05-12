import { useEffect, useState } from 'react'
import {
  Card, Row, Col, Button, Modal, Form, Input, InputNumber,
  Table, Tag, Progress, message, Popconfirm, Descriptions, Select
} from 'antd'
import {
  PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined
} from '@ant-design/icons'
import { useWarehouseStore } from '../../stores/warehouseStore'
import type { Warehouse, Location } from '../../types'

export default function WarehousePage() {
  const {
    warehouses, locations,
    loadWarehouses, addWarehouse, updateWarehouse, removeWarehouse,
    loadLocations, addLocation, updateLocation, removeLocation,
  } = useWarehouseStore()

  const [selectedWarehouse, setSelectedWarehouse] = useState<Warehouse | null>(null)
  const [warehouseModalOpen, setWarehouseModalOpen] = useState(false)
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null)
  const [locationModalOpen, setLocationModalOpen] = useState(false)
  const [editingLocation, setEditingLocation] = useState<Location | null>(null)
  const [warehouseForm] = Form.useForm()
  const [locationForm] = Form.useForm()

  useEffect(() => {
    loadWarehouses()
    loadLocations()
  }, [loadWarehouses, loadLocations])

  const filteredLocations = locations.filter(
    (l) => l.warehouseId === selectedWarehouse?.id
  )

  const locationOccupancy = (warehouse: Warehouse) => {
    const count = locations.filter((l) => l.warehouseId === warehouse.id).length
    return warehouse.totalLocations > 0
      ? Math.round((count / warehouse.totalLocations) * 100)
      : 0
  }

  const handleAddWarehouse = () => {
    setEditingWarehouse(null)
    warehouseForm.resetFields()
    setWarehouseModalOpen(true)
  }

  const handleEditWarehouse = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse)
    warehouseForm.setFieldsValue(warehouse)
    setWarehouseModalOpen(true)
  }

  const handleDeleteWarehouse = (id: string) => {
    removeWarehouse(id)
    if (selectedWarehouse?.id === id) {
      setSelectedWarehouse(null)
    }
    message.success('仓库已删除')
  }

  const handleWarehouseOk = () => {
    warehouseForm.validateFields().then((values) => {
      if (editingWarehouse) {
        updateWarehouse(editingWarehouse.id, values)
        message.success('仓库已更新')
      } else {
        addWarehouse(values)
        message.success('仓库已添加')
      }
      setWarehouseModalOpen(false)
      setEditingWarehouse(null)
    })
  }

  const handleAddLocation = () => {
    setEditingLocation(null)
    locationForm.resetFields()
    locationForm.setFieldsValue({ warehouseId: selectedWarehouse?.id, status: 'active' })
    setLocationModalOpen(true)
  }

  const handleEditLocation = (location: Location) => {
    setEditingLocation(location)
    locationForm.setFieldsValue(location)
    setLocationModalOpen(true)
  }

  const handleDeleteLocation = (id: string) => {
    removeLocation(id)
    message.success('库位已删除')
  }

  const handleLocationOk = () => {
    locationForm.validateFields().then((values) => {
      if (editingLocation) {
        updateLocation(editingLocation.id, values)
        message.success('库位已更新')
      } else {
        addLocation(values)
        message.success('库位已添加')
      }
      setLocationModalOpen(false)
      setEditingLocation(null)
    })
  }

  const locationColumns = [
    {
      title: '库位编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
    },
    {
      title: '容量',
      dataIndex: 'capacity',
      key: 'capacity',
      width: 100,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          active: 'green',
          inactive: 'default',
          full: 'red',
        }
        const labelMap: Record<string, string> = {
          active: '启用',
          inactive: '停用',
          full: '已满',
        }
        return <Tag color={colorMap[status]}>{labelMap[status] || status}</Tag>
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: unknown, record: Location) => (
        <span>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditLocation(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该库位？"
            onConfirm={() => handleDeleteLocation(record.id)}
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </span>
      ),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>
          <HomeOutlined style={{ marginRight: 8 }} />
          仓库管理
        </h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAddWarehouse}>
          添加仓库
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        {warehouses.map((warehouse) => {
          const occupancy = locationOccupancy(warehouse)
          const isSelected = selectedWarehouse?.id === warehouse.id
          return (
            <Col key={warehouse.id} xs={24} sm={12} lg={8} xl={6}>
              <Card
                hoverable
                onClick={() =>
                  setSelectedWarehouse(isSelected ? null : warehouse)
                }
                style={{
                  border: isSelected ? '2px solid #1677ff' : undefined,
                  cursor: 'pointer',
                }}
                actions={[
                  <Button
                    type="text"
                    icon={<EditOutlined />}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleEditWarehouse(warehouse)
                    }}
                    key="edit"
                  />,
                  <Popconfirm
                    title="确定删除该仓库？"
                    onConfirm={() => handleDeleteWarehouse(warehouse.id)}
                    key="delete"
                  >
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </Popconfirm>,
                ]}
              >
                <Card.Meta
                  title={warehouse.name}
                  description={
                    <Descriptions column={1} size="small">
                      <Descriptions.Item label="位置">
                        {warehouse.location}
                      </Descriptions.Item>
                      <Descriptions.Item label="库位总数">
                        {warehouse.totalLocations}
                      </Descriptions.Item>
                    </Descriptions>
                  }
                />
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 4, fontSize: 12, color: '#666' }}>
                    库位占用 ({occupancy}%)
                  </div>
                  <Progress
                    percent={occupancy}
                    size="small"
                    status={occupancy >= 100 ? 'exception' : 'active'}
                  />
                </div>
              </Card>
            </Col>
          )
        })}
      </Row>

      {warehouses.length === 0 && (
        <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>
          暂无仓库数据，请点击"添加仓库"按钮创建
        </div>
      )}

      {selectedWarehouse && (
        <Card
          title={`${selectedWarehouse.name} - 库位管理`}
          style={{ marginTop: 24 }}
          extra={
            <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddLocation}>
              添加库位
            </Button>
          }
        >
          <Table
            rowKey="id"
            columns={locationColumns}
            dataSource={filteredLocations}
            pagination={false}
            size="small"
          />
        </Card>
      )}

      <Modal
        title={editingWarehouse ? '编辑仓库' : '添加仓库'}
        open={warehouseModalOpen}
        onOk={handleWarehouseOk}
        onCancel={() => {
          setWarehouseModalOpen(false)
          setEditingWarehouse(null)
        }}
        destroyOnClose
      >
        <Form form={warehouseForm} layout="vertical">
          <Form.Item name="name" label="仓库名称" rules={[{ required: true, message: '请输入仓库名称' }]}>
            <Input placeholder="请输入仓库名称" />
          </Form.Item>
          <Form.Item name="location" label="位置" rules={[{ required: true, message: '请输入仓库位置' }]}>
            <Input placeholder="请输入仓库位置" />
          </Form.Item>
          <Form.Item name="totalLocations" label="库位总数" rules={[{ required: true, message: '请输入库位总数' }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入库位总数" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入仓库描述" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingLocation ? '编辑库位' : '添加库位'}
        open={locationModalOpen}
        onOk={handleLocationOk}
        onCancel={() => {
          setLocationModalOpen(false)
          setEditingLocation(null)
        }}
        destroyOnClose
      >
        <Form form={locationForm} layout="vertical">
          <Form.Item name="warehouseId" label="所属仓库" hidden>
            <Input />
          </Form.Item>
          <Form.Item name="code" label="库位编码" rules={[{ required: true, message: '请输入库位编码' }]}>
            <Input placeholder="请输入库位编码" />
          </Form.Item>
          <Form.Item name="capacity" label="容量" rules={[{ required: true, message: '请输入容量' }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入容量" />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true, message: '请选择状态' }]}>
            <Select>
              <Select.Option value="active">启用</Select.Option>
              <Select.Option value="inactive">停用</Select.Option>
              <Select.Option value="full">已满</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入库位描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}