
// uniCloud云函数上传脚本
// 使用方法：将此代码放入云函数中执行

'use strict';

const db = uniCloud.database();
const collection = db.collection('chinese_dictionary');

exports.main = async (event, context) => {
    const { batchData, batchNumber } = event;
    
    try {
        console.log(`开始上传批次 ${batchNumber}，包含 ${batchData.length} 条记录`);
        
        // 分小批次插入，避免单次操作数据量过大
        const smallBatchSize = 100;
        const results = [];
        
        for (let i = 0; i < batchData.length; i += smallBatchSize) {
            const smallBatch = batchData.slice(i, i + smallBatchSize);
            
            try {
                const result = await collection.add(smallBatch);
                results.push(result);
                console.log(`小批次 ${Math.floor(i/smallBatchSize) + 1} 上传成功，插入 ${smallBatch.length} 条记录`);
            } catch (error) {
                console.error(`小批次 ${Math.floor(i/smallBatchSize) + 1} 上传失败:`, error);
                throw error;
            }
        }
        
        return {
            success: true,
            message: `批次 ${batchNumber} 上传完成`,
            insertedCount: batchData.length,
            results: results
        };
        
    } catch (error) {
        console.error(`批次 ${batchNumber} 上传失败:`, error);
        return {
            success: false,
            message: error.message,
            batchNumber: batchNumber
        };
    }
};
