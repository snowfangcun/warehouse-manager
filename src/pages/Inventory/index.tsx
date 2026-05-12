import { useEffect, useState, useMemo } from 'react'
import {
  Card, Table, Button, Modal, Form, Input, InputNumber, Select, Tag, Space, message,
  Popconfirm, Descriptions, Statistic, Row, Col
} from 'antd'
import {
  PlusOutlined, PlayCircleOutlined, CheckCircleOutlined, FileTextOutlined
} from '@ant-design/icons'
import { useInventoryStore } from '../../stores/inventoryStore'
import { useWarehouseStore } from '../../stores/warehouseStore'
import { useGoodsStore } from '../../stores/goodsStore'
import type { InventoryTask, InventoryRecord } from '../../types'

export default function InventoryPage() {
  const {
    inventoryList, inventoryTasks, inventoryRecords,
    loadInventory, loadTasks, createTask, startTask, completeTask, addRecord, loadRecordsByTask
  } = useInventoryStore()
  const { warehouses, locations, loadWarehouses, loadLocations } = useWarehouseStore()
  const { goodsList, loadGoods } = useGoodsStore()

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [startModalOpen, setStartModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<InventoryTask | null>(null)
  const [startItems, setStartItems] = useState<Array<{
    locationId: string
    goodsId: string
    systemQuantity: number
    actualQuantity: number
  }>>([])
  const [createForm] = Form.useForm()

  useEffect(() => {
    loadInventory()
    loadTasks()
    loadWarehouses()
    loadLocations()
    loadGoods()
  }, [loadInventory, loadTasks, loadWarehouses, loadLocations, loadGoods])

  const warehouseMap = useMemo(() => {
    const map = new Map<string, { name: string; location: string }>()
    for (const w of warehouses) {
      map.set(w.id, { name: w.name, location: w.location })
    }
    return map
  }, [warehouses])

  const goodsMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const g of goodsList) {
      map.set(g.id, g.name)
    }
    return map
  }, [goodsList])

  const locationMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const l of locations) {
      map.set(l.id, l.code)
    }
    return map
  }, [locations])

  const handleCreateTask = () => {
    createForm.resetFields()
    setCreateModalOpen(true)
  }

  const handleCreateSubmit = () => {
    createForm.validateFields().then((values) => {
      createTask({
        warehouseId: values.warehouseId,
        assignee: values.assignee,
      })
      message.success('盘点任务已创建')
      setCreateModalOpen(false)
    })
  }

  const handleStartInventory = (task: InventoryTask) => {
    startTask(task.id)
    setSelectedTask(task)

    const warehouseLocations = locations.filter(l => l.warehouseId === task.warehouseId)
    const locationIds = warehouseLocations.map(l => l.id)
    const warehouseInventory = inventoryList.filter(item => locationIds.includes(item.locationId))

    const items = warehouseInventory.map(item => ({
      locationId: item.locationId,
      goodsId: item.goodsId,
      systemQuantity: item.quantity,
      actualQuantity: item.quantity,
    }))

    setStartItems(items)
    setStartModalOpen(true)
  }

  const handleStartSubmit = () => {
    if (selectedTask) {
      for (const item of startItems) {
        addRecord({
          taskId: selectedTask.id,
          locationId: item.locationId,
          goodsId: item.goodsId,
          systemQuantity: item.systemQuantity,
          actualQuantity: item.actualQuantity,
          remark: '',
        })
      }
      message.success('盘点数据已提交')
      setStartModalOpen(false)
      loadTasks()
    }
  }

  const handleCompleteInventory = (id: string) => {
    completeTask(id)
    message.success('盘点任务已完成')
  }

  const handleViewDetails = (task: InventoryTask) => {
    setSelectedTask(task)
    loadRecordsByTask(task.id)
    setDetailModalOpen(true)
  }

  const handleActualQuantityChange = (index: number, value: number | null) => {
    const newItems = [...startItems]
    newItems[index] = { ...newItems[index], actualQuantity: value ?? 0 }
    setStartItems(newItems)
  }

  const statusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'orange',
      in_progress: 'blue',
      completed: 'green',
    }
    const labelMap: Record<string, string> = {
      pending: '待处理',
      in_progress: '进行中',
      completed: '已完成',
    }
    return <Tag color={colorMap[status]}>{labelMap[status] || status}</Tag>
  }

  const recordStatusTag = (status: string) => {
    const colorMap: Record<string, string> = {
      pending: 'default',
      matched: 'green',
      mismatched: 'red',
    }
    const labelMap: Record<string, string> = {
      pending: '待盘点',
      matched: '一致',
      mismatched: '差异',
    }
    return <Tag color={colorMap[status]}>{labelMap[status] || status}</Tag>
  }

  const columns = [
    {
      title: '盘点单号',
      dataIndex: 'taskNo',
      key: 'taskNo',
      width: 180,
    },
    {
      title: '仓库',
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      width: 150,
      render: (warehouseId: string) => {
        const wh = warehouseMap.get(warehouseId)
        return wh ? wh.name : '-'
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => statusTag(status),
    },
    {
      title: '负责人',
      dataIndex: 'assignee',
      key: 'assignee',
      width: 120,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      width: 240,
      render: (_: unknown, record: InventoryTask) => (
        <Space>
          {record.status === 'pending' && (
            <Button
              type="link"
              size="small"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStartInventory(record)}
            >
              开始盘点
            </Button>
          )}
          {record.status === 'in_progress' && (
            <Popconfirm
              title="确定完成盘点？"
              onConfirm={() => handleCompleteInventory(record.id)}
            >
              <Button
                type="link"
                size="small"
                icon={<CheckCircleOutlined />}
              >
                完成盘点
              </Button>
            </Popconfirm>
          )}
          {record.status === 'completed' && (
            <Button
              type="link"
              size="small"
              icon={<FileTextOutlined />}
              onClick={() => handleViewDetails(record)}
            >
              查看详情
            </Button>
          )}
        </Space>
      ),
    },
  ]

  const recordColumns = [
    {
      title: '库位',
      dataIndex: 'locationId',
      key: 'locationId',
      width: 120,
      render: (locationId: string) => locationMap.get(locationId) || '-',
    },
    {
      title: '货物',
      dataIndex: 'goodsId',
      key: 'goodsId',
      width: 150,
      render: (goodsId: string) => goodsMap.get(goodsId) || '-',
    },
    {
      title: '系统数量',
      dataIndex: 'systemQuantity',
      key: 'systemQuantity',
      width: 100,
    },
    {
      title: '实际数量',
      dataIndex: 'actualQuantity',
      key: 'actualQuantity',
      width: 100,
    },
    {
      title: '差异',
      dataIndex: 'difference',
      key: 'difference',
      width: 100,
      render: (diff: number) => {
        if (diff === 0) return <span style={{ color: '#52c41a' }}>{diff}</span>
        return <span style={{ color: '#ff4d4f' }}>{diff > 0 ? `+${diff}` : diff}</span>
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => recordStatusTag(status),
    },
  ]

  const startColumns = [
    {
      title: '库位',
      dataIndex: 'locationId',
      key: 'locationId',
      width: 120,
      render: (locationId: string) => locationMap.get(locationId) || '-',
    },
    {
      title: '货物',
      dataIndex: 'goodsId',
      key: 'goodsId',
      width: 150,
      render: (goodsId: string) => goodsMap.get(goodsId) || '-',
    },
    {
      title: '系统数量',
      dataIndex: 'systemQuantity',
      key: 'systemQuantity',
      width: 100,
    },
    {
      title: '实际数量',
      key: 'actualQuantity',
      width: 150,
      render: (_: unknown, __: unknown, index: number) => (
        <InputNumber
          min={0}
          value={startItems[index]?.actualQuantity}
          onChange={(value) => handleActualQuantityChange(index, value)}
          style={{ width: '100%' }}
        />
      ),
    },
  ]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>盘点管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreateTask}>
          创建盘点任务
        </Button>
      </div>

      <Card>
        <Table
          rowKey="id"
          columns={columns}
          dataSource={inventoryTasks}
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      <Modal
        title="创建盘点任务"
        open={createModalOpen}
        onOk={handleCreateSubmit}
        onCancel={() => setCreateModalOpen(false)}
        destroyOnClose
      >
        <Form form={createForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="warehouseId" label="选择仓库" rules={[{ required: true, message: '请选择仓库' }]}>
            <Select placeholder="请选择仓库">
              {warehouses.map((w) => (
                <Select.Option key={w.id} value={w.id}>{w.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="assignee" label="负责人" rules={[{ required: true, message: '请输入负责人' }]}>
            <Input placeholder="请输入负责人" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="开始盘点"
        open={startModalOpen}
        onOk={handleStartSubmit}
        onCancel={() => setStartModalOpen(false)}
        width={800}
        destroyOnClose
      >
        {startItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: '#999' }}>
            该仓库暂无库存数据
          </div>
        ) : (
          <Table
            rowKey={(_, index) => String(index)}
            columns={startColumns}
            dataSource={startItems}
            pagination={false}
            size="small"
          />
        )}
      </Modal>

      <Modal
        title="盘点详情"
        open={detailModalOpen}
        onCancel={() => setDetailModalOpen(false)}
        footer={<Button onClick={() => setDetailModalOpen(false)}>关闭</Button>}
        width={900}
        destroyOnClose
      >
        {selectedTask && (
          <>
            <Descriptions bordered column={2} size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="盘点单号">{selectedTask.taskNo}</Descriptions.Item>
              <Descriptions.Item label="仓库">
                {warehouseMap.get(selectedTask.warehouseId)?.name || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="状态">{statusTag(selectedTask.status)}</Descriptions.Item>
              <Descriptions.Item label="负责人">{selectedTask.assignee}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{selectedTask.createdAt}</Descriptions.Item>
              <Descriptions.Item label="完成时间">{selectedTask.completedAt || '-'}</Descriptions.Item>
            </Descriptions>

            <Row gutter={16} style={{ marginBottom: 24 }}>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="盘点记录数"
                    value={inventoryRecords.length}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="一致"
                    value={inventoryRecords.filter(r => r.status === 'matched').length}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small">
                  <Statistic
                    title="差异"
                    value={inventoryRecords.filter(r => r.status === 'mismatched').length}
                    valueStyle={{ color: '#ff4d4f' }}
                  />
                </Card>
              </Col>
            </Row>

            <Table
              rowKey="id"
              columns={recordColumns}
              dataSource={inventoryRecords}
              pagination={false}
              size="small"
            />
          </>
        )}
      </Modal>
    </div>
  )
}