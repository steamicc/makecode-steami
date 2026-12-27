#include "Flash.h"
#include "pxt.h"

#include "stm32wbxx_hal.h"

// Internal flash of the STM32WB55, for RAFFS.
//
// The flash is written by double words (8 bytes) that carry an ECC: a double word can be written only
// once between two erasures. RAFFS respects that, as it aligns each write on 8 bytes and never goes
// back on data already written; it fills the bytes it does not write with 0xff.
//
// The radio core executes its code from the same flash: when it runs, an erasure must be negotiated
// with it (semaphores of AN5289). MakeCode does not start it, so the functions below refuse to work
// instead of disturbing it.

namespace codal {

static bool radioCoreRuns() {
    return (PWR->CR4 & PWR_CR4_C2BOOT) != 0;
}

int ZFlash::pageSize(uintptr_t address) {
    (void)address;
    return FLASH_PAGE_SIZE;
}

int ZFlash::totalSize() {
    return FLASH_SIZE;
}

int ZFlash::erasePage(uintptr_t address) {
    if (radioCoreRuns())
        return -1;

    FLASH_EraseInitTypeDef erase = {};
    erase.TypeErase = FLASH_TYPEERASE_PAGES;
    erase.Page = (address - FLASH_BASE) / FLASH_PAGE_SIZE;
    erase.NbPages = 1;

    uint32_t failedPage = 0;
    HAL_FLASH_Unlock();
    __HAL_FLASH_CLEAR_FLAG(FLASH_FLAG_ALL_ERRORS);
    auto status = HAL_FLASHEx_Erase(&erase, &failedPage);
    HAL_FLASH_Lock();

    return status == HAL_OK ? 0 : -2;
}

int ZFlash::writeBytes(uintptr_t dst, const void *src, uint32_t len) {
    if ((dst & 7) || (len & 7) || radioCoreRuns())
        return -1;

    auto bytes = (const uint8_t *)src;
    int result = 0;

    HAL_FLASH_Unlock();
    __HAL_FLASH_CLEAR_FLAG(FLASH_FLAG_ALL_ERRORS);
    for (uint32_t i = 0; i < len && result == 0; i += 8) {
        uint64_t value;
        memcpy(&value, bytes + i, sizeof(value));
        if (value == ~0ULL)
            continue; // nothing to write there, the double word stays free
        if (*(volatile uint64_t *)(dst + i) != ~0ULL)
            result = -3; // already written
        else if (HAL_FLASH_Program(FLASH_TYPEPROGRAM_DOUBLEWORD, dst + i, value) != HAL_OK)
            result = -2;
    }
    HAL_FLASH_Lock();

    return result;
}

} // namespace codal
