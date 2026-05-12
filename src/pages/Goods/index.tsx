import { useEffect, useState, useMemo } from 'react'
import { Table, Button, Modal, Form, Input, InputNumber, Select, Tree, Card, Space, Tag, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, AppstoreAddOutlined } from '@ant-design/icons'
import type { DataNode } from 'antd/es/tree'
import { useGoodsStore } from '../../stores/goodsStore'
import type { Goods, GoodsCategory } from '../../types'

function buildTreeData(categories: GoodsCategory[]): DataNode[] {
  const roots = categories.filter((c) => !c.parentId)
  const map = new Map<string, DataNode[]>()

  for (const cat of categories) {
    if (cat.parentId) {
      const existing = map.get(cat.parentId) || []
      existing.push({ title: cat.name, key: cat.id })
      map.set(cat.parentId, existing)
    }
  }

  return roots.map((root) => ({
    title: root.name,
    key: root.id,
    children: map.get(root.id) || [],
  }))
}

export default function GoodsPage() {
  const { categories, goodsList, loadCategories, addCategory, updateCategory, removeCategory, loadGoods, addGoods, updateGoods, removeGoods } = useGoodsStore()

  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [searchText, setSearchText] = useState('')

  const [goodsModalOpen, setGoodsModalOpen] = useState(false)
  const [editingGoods, setEditingGoods] = useState<Goods | null>(null)
  const [goodsForm] = Form.useForm()

  const [categoryModalOpen, setCategoryModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<GoodsCategory | null>(null)
  const [categoryForm] = Form.useForm()

  useEffect(() => {
    loadCategories()
    loadGoods()
  }, [loadCategories, loadGoods])

  const categoryTreeData = useMemo(() => buildTreeData(categories), [categories])
  const categoryMap = useMemo(() => {
    const map = new Map<string, GoodsCategory>()
    for (const cat of categories) {
      map.set(cat.id, cat)
    }
    return map
  }, [categories])

  const filteredGoods = useMemo(() => {
    let list = goodsList
    if (selectedCategoryId) {
      const subIds: string[] = [selectedCategoryId]
      for (const cat of categories) {
        if (cat.parentId === selectedCategoryId) {
          subIds.push(cat.id)
        }
      }
      list = list.filter((g) => subIds.includes(g.categoryId))
    }
    if (searchText) {
      const lower = searchText.toLowerCase()
      list = list.filter((g) => g.name.toLowerCase().includes(lower) || g.sku.toLowerCase().includes(lower))
    }
    return list
  }, [goodsList, selectedCategoryId, searchText, categories])

  function handleAddGoods() {
    setEditingGoods(null)
    goodsForm.resetFields()
    setGoodsModalOpen(true)
  }

  function handleEditGoods(record: Goods) {
    setEditingGoods(record)
    goodsForm.setFieldsValue(record)
    setGoodsModalOpen(true)
  }

  function handleDeleteGoods(id: string) {
    removeGoods(id)
    message.success('货物已删除')
  }

  function handleGoodsSubmit() {
    goodsForm.validateFields().then((values) => {
      if (editingGoods) {
        updateGoods(editingGoods.id, values)
        message.success('货物已更新')
      } else {
        addGoods(values)
        message.success('货物已添加')
      }
      setGoodsModalOpen(false)
      goodsForm.resetFields()
    })
  }

  function handleAddCategory() {
    setEditingCategory(null)
    categoryForm.resetFields()
    setCategoryModalOpen(true)
  }

  function handleEditCategory(e: React.MouseEvent, cat: GoodsCategory) {
    e.stopPropagation()
    setEditingCategory(cat)
    categoryForm.setFieldsValue(cat)
    setCategoryModalOpen(true)
  }

  function handleDeleteCategory(id: string) {
    removeCategory(id)
    message.success('分类已删除')
  }

  function handleCategorySubmit() {
    categoryForm.validateFields().then((values) => {
      if (editingCategory) {
        updateCategory(editingCategory.id, values)
        message.success('分类已更新')
      } else {
        addCategory({ ...values, parentId: values.parentId || null })
        message.success('分类已添加')
      }
      setCategoryModalOpen(false)
      categoryForm.resetFields()
    })
  }

  const goodsColumns = [
    {
      title: '货物名称',
      dataIndex: 'name',
      key: 'name',
      width: 160,
    },
    {
      title: 'SKU',
      dataIndex: 'sku',
      key: 'sku',
      width: 120,
    },
    {
      title: '分类',
      dataIndex: 'categoryId',
      key: 'categoryId',
      width: 120,
      render: (categoryId: string) => {
        const cat = categoryMap.get(categoryId)
        return cat ? <Tag>{cat.name}</Tag> : '-'
      },
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
      width: 80,
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      render: (_: unknown, record: Goods) => (
        <Space>
          <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEditGoods(record)}>
            编辑
          </Button>
          <Popconfirm title="确定删除该货物？" onConfirm={() => handleDeleteGoods(record.id)} okText="确定" cancelText="取消">
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div style={{ display: 'flex', gap: 16, height: '100%' }}>
      <Card
        title={
          <Space>
            <AppstoreAddOutlined />
            <span>货物分类</span>
          </Space>
        }
        extra={
          <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddCategory}>
            新增
          </Button>
        }
        style={{ width: 280, flexShrink: 0 }}
      >
        <Tree
          treeData={categoryTreeData}
          selectedKeys={selectedCategoryId ? [selectedCategoryId] : []}
          onSelect={(keys) => {
            setSelectedCategoryId(keys.length > 0 ? (keys[0] as string) : null)
          }}
          titleRender={(node) => {
            const cat = categoryMap.get(node.key as string)
            return (
              <Space style={{ display: 'flex', justifyContent: 'space-between', width: '100%', paddingRight: 4 }}>
                <span>{node.title as string}</span>
                {cat && (
                  <Space size={0}>
                    <Button type="text" size="small" icon={<EditOutlined />} onClick={(e) => handleEditCategory(e, cat)} />
                    <Popconfirm title="确定删除该分类？" onConfirm={() => handleDeleteCategory(cat.id)} okText="确定" cancelText="取消">
                      <Button type="text" size="small" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                    </Popconfirm>
                  </Space>
                )}
              </Space>
            )
          }}
          style={{ marginTop: -8 }}
        />
      </Card>

      <Card
        title={
          <Space>
            <span>货物列表</span>
            <Input.Search
              placeholder="搜索名称/SKU"
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onSearch={(value) => setSearchText(value)}
              style={{ width: 240 }}
            />
          </Space>
        }
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddGoods}>
            新增货物
          </Button>
        }
        style={{ flex: 1 }}
      >
        <Table
          dataSource={filteredGoods}
          columns={goodsColumns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `共 ${total} 条` }}
        />
      </Card>

      <Modal
        title={editingGoods ? '编辑货物' : '新增货物'}
        open={goodsModalOpen}
        onOk={handleGoodsSubmit}
        onCancel={() => {
          setGoodsModalOpen(false)
          goodsForm.resetFields()
        }}
        okText="确定"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={goodsForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="货物名称" rules={[{ required: true, message: '请输入货物名称' }]}>
            <Input placeholder="请输入货物名称" />
          </Form.Item>
          <Form.Item name="sku" label="SKU" rules={[{ required: true, message: '请输入SKU' }]}>
            <Input placeholder="请输入SKU" />
          </Form.Item>
          <Form.Item name="categoryId" label="分类" rules={[{ required: true, message: '请选择分类' }]}>
            <Select placeholder="请选择分类">
              {categories.map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="unit" label="单位" rules={[{ required: true, message: '请输入单位' }]}>
            <Input placeholder="例如：个、箱、台" />
          </Form.Item>
          <Form.Item name="price" label="单价" rules={[{ required: true, message: '请输入单价' }]}>
            <InputNumber min={0} precision={2} prefix="¥" style={{ width: '100%' }} placeholder="请输入单价" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入描述信息" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingCategory ? '编辑分类' : '新增分类'}
        open={categoryModalOpen}
        onOk={handleCategorySubmit}
        onCancel={() => {
          setCategoryModalOpen(false)
          categoryForm.resetFields()
        }}
        okText="确定"
        cancelText="取消"
        destroyOnClose
      >
        <Form form={categoryForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="分类名称" rules={[{ required: true, message: '请输入分类名称' }]}>
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item name="parentId" label="父级分类">
            <Select placeholder="无（顶级分类）" allowClear>
              {categories.map((cat) => (
                <Select.Option key={cat.id} value={cat.id}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="请输入分类描述" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}