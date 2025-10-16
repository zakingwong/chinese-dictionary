
// 客户端批量上传脚本
// 在uniapp项目中使用

export class ChineseDictionaryUploader {
    constructor() {
        this.uploadedBatches = 0;
        this.totalBatches = 0;
    }

    /**
     * 上传所有批次数据
     */
    async uploadAllBatches() {
        try {
            // 获取批次文件列表（需要先将JSON文件放到项目的static目录下）
            const batchFiles = []; // 这里需要手动填入批次文件名列表
            
            this.totalBatches = batchFiles.length;
            console.log(`开始上传 ${this.totalBatches} 个批次的数据`);

            for (let i = 0; i < batchFiles.length; i++) {
                await this.uploadBatch(batchFiles[i], i + 1);
                this.uploadedBatches++;
                
                // 显示进度
                const progress = Math.round((this.uploadedBatches / this.totalBatches) * 100);
                console.log(`上传进度: ${progress}% (${this.uploadedBatches}/${this.totalBatches})`);
                
                // 每个批次之间稍作延迟，避免请求过于频繁
                await this.delay(1000);
            }

            console.log('所有数据上传完成！');
            return { success: true, message: '数据上传完成' };

        } catch (error) {
            console.error('上传过程中出现错误:', error);
            return { success: false, message: error.message };
        }
    }

    /**
     * 上传单个批次
     */
    async uploadBatch(filename, batchNumber) {
        try {
            // 读取批次数据文件
            const response = await uni.request({
                url: `/static/${filename}`,
                method: 'GET'
            });

            if (response.statusCode !== 200) {
                throw new Error(`读取文件 ${filename} 失败`);
            }

            const batchData = response.data;

            // 调用云函数上传数据
            const result = await uniCloud.callFunction({
                name: 'uploadChineseDictionary', // 云函数名称
                data: {
                    batchData: batchData,
                    batchNumber: batchNumber
                }
            });

            if (!result.result.success) {
                throw new Error(result.result.message);
            }

            console.log(`批次 ${batchNumber} 上传成功`);
            return result.result;

        } catch (error) {
            console.error(`批次 ${batchNumber} 上传失败:`, error);
            throw error;
        }
    }

    /**
     * 延迟函数
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// 使用示例：
// const uploader = new ChineseDictionaryUploader();
// uploader.uploadAllBatches();
